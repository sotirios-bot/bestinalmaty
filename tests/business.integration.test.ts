import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CITIES } from "@/config/cities";
import { point, resetTestDb, square, TEST_DB } from "./helpers/db";

const city = CITIES[0];

describe.skipIf(!TEST_DB)("business funnel, payments, crons and seeding", () => {
  let sql: ReturnType<typeof postgres>;
  let cityId: string;
  let ownerId: string;
  let listingId: string;

  beforeAll(async () => {
    await resetTestDb();
    sql = postgres(TEST_DB!, { max: 1, onnotice: () => {} });
    [{ id: cityId }] = await sql`SELECT id FROM cities WHERE slug = ${city.slug}`;
    await sql`INSERT INTO neighbourhoods (id, city_id, slug, name, geom) VALUES (gen_random_uuid(), ${cityId}, 'test-area', '{"en":"Test Area"}', ${square(76.93, 43.24, 0.02)})`;
    [{ id: ownerId }] = await sql`INSERT INTO pii.people (id, email, roles) VALUES (gen_random_uuid(), 'owner@example.com', '{owner}') RETURNING id`;
  }, 60_000);

  afterAll(async () => {
    await sql?.end();
  });

  it("creates an owner listing pending review, finds duplicates, applies a revision", async () => {
    const svc = await import("@/lib/listings/service");
    const { applyRevision } = await import("@/lib/listings/revisions");
    const r = await svc.createOwnerListing(cityId, ownerId, {
      name: "Test Coffee House", categoryKey: "cafes", shortDescription: "Coffee.", address: "Test 1", lat: 43.24, lng: 76.93,
      phone: "+77011234567", website: "https://example.kz/", priceLevel: 2, hours: [{ weekday: 0, opens: "09:00", closes: "18:00" }],
    }, "en");
    listingId = r.id;
    expect(r.slug).toBe("test-coffee-house");
    const [l] = await sql`SELECT status, claimed, source, neighbourhood_id IS NOT NULL AS has_nb FROM listings WHERE id = ${r.id}`;
    expect(l).toMatchObject({ status: "pending_review", claimed: true, source: "owner", has_nb: true });
    expect(await svc.isOwner(ownerId, r.id)).toBe(true);
    // Pending listings are hidden from public duplicate search but visible to the duplicate check.
    expect(await svc.findSimilarListings(cityId, "Test Coffee House")).toHaveLength(0);
    const [dup] = await svc.findSimilarListings(cityId, "Test Coffee House", { lng: 76.9301, lat: 43.2401 }, true);
    expect(dup?.id).toBe(r.id);
    expect(svc.isDuplicate(dup)).toBe(true);

    const [rev] = await sql`INSERT INTO listing_revisions (id, listing_id, person_id, changes) VALUES (gen_random_uuid(), ${r.id}, ${ownerId},
      ${sql.json({ phone: "+77017654321", longDescription: "Long text", aiProfile: { oneLiner: "Specialty coffee" } })}) RETURNING id`;
    await applyRevision(rev.id, ownerId, "en");
    const [after] = await sql`SELECT l.phone, p.long_description->>'en' AS long, p.ai_profile->>'oneLiner' AS one, r.status FROM listings l
      JOIN listing_profiles p ON p.listing_id = l.id JOIN listing_revisions r ON r.listing_id = l.id WHERE l.id = ${r.id}`;
    expect(after).toMatchObject({ phone: "+77017654321", long: "Long text", one: "Specialty coffee", status: "approved" });
  });

  it("approves a claim: owner added, other claims closed", async () => {
    const { approveClaim, emailMatchesWebsite } = await import("@/lib/listings/claims");
    expect(emailMatchesWebsite("me@example.kz", "https://www.example.kz/")).toBe(true);
    expect(emailMatchesWebsite("me@gmail.com", "https://example.kz/")).toBe(false);
    const [{ id: other }] = await sql`INSERT INTO pii.people (id, email, roles) VALUES (gen_random_uuid(), 'other@example.com', '{owner}') RETURNING id`;
    const [{ id: seeded }] = await sql`INSERT INTO listings (id, city_id, slug, status, category_id, name, address, location, source)
      VALUES (gen_random_uuid(), ${cityId}, 'test-seeded', 'seeded', (SELECT id FROM categories WHERE key='hotels'), 'Test Hotel', 'Test 2', ${point(76.931, 43.241)}, 'google') RETURNING id`;
    const [c1] = await sql`INSERT INTO claims (id, listing_id, person_id, method, status) VALUES (gen_random_uuid(), ${seeded}, ${other}, 'email', 'pending_review') RETURNING id`;
    const [c2] = await sql`INSERT INTO claims (id, listing_id, person_id, method, status) VALUES (gen_random_uuid(), ${seeded}, ${ownerId}, 'phone', 'pending_review') RETURNING id`;
    await approveClaim(c1.id, null);
    const rows = await sql`SELECT id, status FROM claims WHERE listing_id = ${seeded} ORDER BY created_at`;
    expect(rows.find((r) => r.id === c1.id)?.status).toBe("approved");
    expect(rows.find((r) => r.id === c2.id)?.status).not.toBe("pending_review");
    const [l] = await sql`SELECT claimed FROM listings WHERE id = ${seeded}`;
    expect(l.claimed).toBe(true);
  });

  it("handles PayPro IPNs idempotently and downgrades on refund", async () => {
    const { handleIpn } = await import("@/lib/payments/service");
    const { parseIpn } = await import("@/lib/payments/paypro");
    const body = { IPN_TYPE_NAME: "OrderCharged", ORDER_ID: "o-1", ORDER_TOTAL_AMOUNT: "25000", ORDER_CUSTOM_FIELDS: `x-listing_id=${listingId},x-owner_id=${ownerId}`, IPN_ID: "1" };
    const r1 = await handleIpn(body, parseIpn(body), true);
    expect(r1.outcome).toBe("processed");
    expect(await handleIpn(body, parseIpn(body), true)).toEqual({ outcome: "duplicate" });
    let [l] = await sql`SELECT tier, paid_until FROM listings WHERE id = ${listingId}`;
    expect(l.tier).toBe("paid");
    expect(new Date(l.paid_until).getTime()).toBeGreaterThan(Date.now() + 360 * 86400_000);
    const bad = { ...body, IPN_ID: "2" };
    expect((await handleIpn(bad, parseIpn(bad), false)).outcome).toBe("error");
    const refund = { ...body, IPN_TYPE_NAME: "OrderRefunded", IPN_ID: "3" };
    expect((await handleIpn(refund, parseIpn(refund), true)).outcome).toBe("processed");
    [l] = await sql`SELECT tier, paid_hidden_at FROM listings WHERE id = ${listingId}`;
    expect(l.tier).toBe("free");
    expect(l.paid_hidden_at).not.toBeNull();
  });

  it("sends reminders once, downgrades on expiry and purges after 90 days", async () => {
    const { runPlanJobs } = await import("@/lib/cron/plans");
    await sql`UPDATE listings SET tier = 'paid', paid_until = now() + interval '10 days', paid_hidden_at = NULL WHERE id = ${listingId}`;
    expect((await runPlanJobs(city)).reminders).toBe(1);
    expect((await runPlanJobs(city)).reminders).toBe(0);
    await sql`UPDATE listings SET paid_until = now() - interval '1 hour' WHERE id = ${listingId}`;
    expect((await runPlanJobs(city)).expired).toBe(1);
    let [l] = await sql`SELECT tier FROM listings WHERE id = ${listingId}`;
    expect(l.tier).toBe("free");
    expect((await sql`SELECT 1 FROM listing_profiles WHERE listing_id = ${listingId}`).length).toBe(1);
    await sql`UPDATE listings SET paid_hidden_at = now() - interval '91 days' WHERE id = ${listingId}`;
    expect((await runPlanJobs(city)).purged).toBe(1);
    expect((await sql`SELECT 1 FROM listing_profiles WHERE listing_id = ${listingId}`).length).toBe(0);
    [l] = await sql`SELECT paid_hidden_at FROM listings WHERE id = ${listingId}`;
    expect(l.paid_hidden_at).toBeNull();
  });

  it("flags a vote spike from new accounts, once", async () => {
    const { scanFraud, SPIKE_MIN_VOTES } = await import("@/lib/cron/fraud");
    await sql`UPDATE listings SET status = 'live' WHERE id = ${listingId}`;
    for (let i = 0; i < SPIKE_MIN_VOTES + 2; i++) {
      const [{ id }] = await sql`INSERT INTO pii.people (id, email, roles) VALUES (gen_random_uuid(), ${`v${i}@example.com`}, '{voter}') RETURNING id`;
      await sql`INSERT INTO votes (id, city_id, voter_id, listing_id, value, month_key, ip_hash) VALUES (gen_random_uuid(), ${cityId}, ${id}, ${listingId}, 1, '2026-12', ${`ip${i % 2}`})`;
    }
    expect((await scanFraud(city)).flagged).toBeGreaterThanOrEqual(1);
    const flags = await sql`SELECT kind FROM fraud_flags WHERE target_id = ${listingId} AND status = 'open'`;
    expect(flags.map((f) => f.kind)).toContain("spike");
    expect(flags.map((f) => f.kind)).toContain("ip_cluster");
    expect((await scanFraud(city)).flagged).toBe(0);
  });

  it("imports only approved, non-excluded, non-duplicate seed candidates", async () => {
    const { importSeedRun } = await import("@/lib/seed/import");
    const [run] = await sql`INSERT INTO seed_runs (id, city_id, status, categories) VALUES (gen_random_uuid(), ${cityId}, 'dry_run', '{cafes}') RETURNING id`;
    const cand = (name: string, gid: string, decision: string, excluded = false) =>
      sql`INSERT INTO seed_candidates (id, run_id, category_key, name, address, lat, lng, google_place_id, twogis_id, decision, reason, excluded)
        VALUES (gen_random_uuid(), ${run.id}, 'cafes', ${name}, 'Addr', 43.245, 76.935, ${gid}, ${"t" + gid}, ${decision}, 'x', ${excluded})`;
    await cand("Seed Cafe One", "g1", "import");
    await cand("Seed Cafe Two", "g2", "import", true);
    await cand("Seed Cafe Three", "g3", "skip");
    await expect(importSeedRun(run.id)).rejects.toThrow();
    await sql`UPDATE seed_runs SET status = 'approved' WHERE id = ${run.id}`;
    expect(await importSeedRun(run.id)).toBe(1);
    const [l] = await sql`SELECT status, source, source_place_ids->>'google' AS g, last_verified_at IS NOT NULL AS verified FROM listings WHERE slug = 'seed-cafe-one'`;
    expect(l).toMatchObject({ status: "seeded", g: "g1", verified: true });
  });

  it("builds sitemaps and llms.txt from the database", async () => {
    const { sitemapXml, sitemapIndexXml } = await import("@/lib/seo/sitemaps");
    const { llmsTxt } = await import("@/lib/seo/llms");
    const xml = await sitemapXml(city, "https://example.test", "listings");
    expect(xml).toContain("https://example.test/p/seed-cafe-one");
    expect(xml).not.toContain("test-coffee-house-pending");
    expect(sitemapIndexXml("https://example.test")).toContain("/sitemaps/videos.xml");
    const txt = await llmsTxt(city, "https://example.test", true);
    expect(txt).toContain("# Best in Almaty");
    expect(txt).toContain("Seed Cafe One");
    expect(txt).not.toMatch(/aggregateRating|stars/i);
  });
});
