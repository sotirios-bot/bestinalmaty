import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CITY } from "@/config/cities";
import { point, resetTestDb, square, TEST_DB } from "./helpers/db";

const city = CITY;

describe.skipIf(!TEST_DB)("business funnel, payments, sitemap", () => {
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
      phone: "+77011234567", website: "https://example.kz/", priceLevel: 2, requestedCategory: null, bestFor: "Laptop work", whatsapp: "+77011234567", starRating: null, hours: [{ weekday: 0, opens: "09:00", closes: "18:00" }],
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

  it("builds the sitemap and llms.txt from the database", async () => {
    const { sitemapXml } = await import("@/lib/seo/sitemaps");
    const { llmsTxt } = await import("@/lib/seo/llms");
    await sql`INSERT INTO listings (id, city_id, slug, status, category_id, name, address, location, source)
      VALUES (gen_random_uuid(), ${cityId}, 'seed-cafe-one', 'seeded', (SELECT id FROM categories WHERE key='cafes'), 'Seed Cafe One', 'Addr', ${point(76.935, 43.245)}, 'google')`;
    const xml = await sitemapXml(city, "https://example.test");
    expect(xml).toContain("https://example.test/p/seed-cafe-one");
    expect(xml).toContain("https://example.test/c/cafes");
    expect(xml).not.toContain("test-coffee-house-pending");
    const txt = await llmsTxt(city, "https://example.test");
    expect(txt).toContain("# Best in Almaty");
    expect(txt).toContain("Seed Cafe One");
    expect(txt).not.toMatch(/aggregateRating|stars/i);
  });
});
