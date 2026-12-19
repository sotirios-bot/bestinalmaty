import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { point, resetTestDb, square, TEST_DB } from "./helpers/db";

describe.skipIf(!TEST_DB)("listings, neighbourhoods and votes (PostGIS)", () => {
  let sql: ReturnType<typeof postgres>;
  let cityId: string;
  let medeu: string;
  let samal: string;
  let cafeA: string;
  let cafeB: string;
  // Imported after DATABASE_URL points at the test database.
  let svc: typeof import("@/lib/votes/service");
  let data: typeof import("@/lib/data/listings");
  let nb: typeof import("@/lib/data/neighbourhoods");

  beforeAll(async () => {
    await resetTestDb();
    sql = postgres(TEST_DB!, { max: 1, onnotice: () => {} });
    svc = await import("@/lib/votes/service");
    data = await import("@/lib/data/listings");
    nb = await import("@/lib/data/neighbourhoods");
    [{ id: cityId }] = await sql`SELECT id FROM cities WHERE slug = 'almaty'`;
    [{ id: medeu }] = await sql`INSERT INTO neighbourhoods (id, city_id, slug, name, geom)
      VALUES (gen_random_uuid(), ${cityId}, 'test-medeu', '{"en":"Test Medeu"}', ${square(76.95, 43.23, 0.01)}) RETURNING id`;
    [{ id: samal }] = await sql`INSERT INTO neighbourhoods (id, city_id, slug, name, geom)
      VALUES (gen_random_uuid(), ${cityId}, 'test-samal', '{"en":"Test Samal"}', ${square(76.98, 43.23, 0.01)}) RETURNING id`;
    const [{ id: cafes }] = await sql`SELECT id FROM categories WHERE key = 'cafes'`;
    [{ id: cafeA }] = await sql`INSERT INTO listings (id, city_id, slug, status, category_id, name, address, location, source)
      VALUES (gen_random_uuid(), ${cityId}, 'test-cafe-a', 'live', ${cafes}, 'Test Cafe A', 'Test street 1', ${point(76.951, 43.231)}, 'admin') RETURNING id`;
    [{ id: cafeB }] = await sql`INSERT INTO listings (id, city_id, slug, status, category_id, name, address, location, source)
      VALUES (gen_random_uuid(), ${cityId}, 'test-cafe-b', 'live', ${cafes}, 'Test Cafe B', 'Test street 2', ${point(76.981, 43.231)}, 'admin') RETURNING id`;
  }, 60_000);

  afterAll(async () => {
    await sql?.end();
  });

  it("assigns neighbourhoods from coordinates, with a nearest fallback and a flag", async () => {
    const rows = await sql`SELECT slug, neighbourhood_id, neighbourhood_flag FROM listings ORDER BY slug`;
    expect(rows[0]).toMatchObject({ neighbourhood_id: medeu, neighbourhood_flag: null });
    expect(rows[1]).toMatchObject({ neighbourhood_id: samal, neighbourhood_flag: null });
    // Just outside Medeu's edge (≈ 100 m) → nearest, flagged.
    await sql`UPDATE listings SET location = ${point(76.9612, 43.23)} WHERE id = ${cafeA}`;
    let [a] = await sql`SELECT neighbourhood_id, neighbourhood_flag FROM listings WHERE id = ${cafeA}`;
    expect(a).toMatchObject({ neighbourhood_id: medeu, neighbourhood_flag: "nearest" });
    // Far away → none.
    await sql`UPDATE listings SET location = ${point(77.15, 43.4)} WHERE id = ${cafeA}`;
    [a] = await sql`SELECT neighbourhood_id, neighbourhood_flag FROM listings WHERE id = ${cafeA}`;
    expect(a).toMatchObject({ neighbourhood_id: null, neighbourhood_flag: "none" });
    await sql`UPDATE listings SET location = ${point(76.951, 43.231)} WHERE id = ${cafeA}`;
  });

  it("casts, changes, toggles and recomputes tallies (all-time and monthly)", async () => {
    const base = { cityId, timezone: "Asia/Almaty", target: { type: "listing" as const, id: cafeA } };
    const v1 = "00000000-0000-7000-8000-000000000001";
    const v2 = "00000000-0000-7000-8000-000000000002";
    const nov = new Date("2026-11-15T10:00:00Z");
    const dec = new Date("2026-12-10T10:00:00Z");

    let t = await svc.castVote({ ...base, voterId: v1, value: 1, now: nov });
    expect(t).toMatchObject({ up: 1, down: 0, mine: 1 });
    t = await svc.castVote({ ...base, voterId: v2, value: -1, now: dec });
    expect(t).toMatchObject({ up: 1, down: 1, monthUp: 0, monthDown: 1, mine: -1 });

    // v1 changes their vote in December: it leaves November's bucket.
    t = await svc.castVote({ ...base, voterId: v1, value: -1, now: dec });
    expect(t).toMatchObject({ up: 0, down: 2, monthDown: 2 });
    const [novRow] = await sql`SELECT up, down FROM vote_tallies_monthly WHERE target_id = ${cafeA} AND month_key = '2026-11'`;
    expect(novRow).toMatchObject({ up: 0, down: 0 });

    // Toggling the same value retracts.
    t = await svc.castVote({ ...base, voterId: v1, value: -1, toggle: true, now: dec });
    expect(t).toMatchObject({ up: 0, down: 1, mine: 0 });

    // One active vote per voter per target, enforced by the database too.
    await expect(
      sql`INSERT INTO votes (id, city_id, voter_id, listing_id, value, month_key) VALUES (gen_random_uuid(), ${cityId}, ${v2}, ${cafeA}, 1, '2026-12')`,
    ).rejects.toThrow(/votes_voter_listing_uq/);

    expect(await svc.myVotes(v2, "listing", [cafeA, cafeB])).toEqual({ [cafeA]: -1 });
  });

  it("SQL and TypeScript scores agree", async () => {
    const { wilsonScore } = await import("@/lib/votes/score");
    for (const [u, d] of [[1, 0], [3, 1], [17, 4], [0, 9]]) {
      const [{ s }] = await sql`SELECT wilson_score(${u}, ${d}) AS s`;
      expect(s).toBeCloseTo(wilsonScore(u, d)!, 9);
    }
  });

  it("admin vote removal recomputes tallies", async () => {
    const v3 = "00000000-0000-7000-8000-000000000003";
    await svc.castVote({ cityId, timezone: "Asia/Almaty", voterId: v3, target: { type: "listing", id: cafeB }, value: 1 });
    const removed = await svc.removeVotes({ voterId: v3 }, "test fraud");
    expect(removed).toBe(1);
    const [t] = await sql`SELECT up, down, score FROM vote_tallies WHERE target_id = ${cafeB}`;
    expect(t).toMatchObject({ up: 0, down: 0, score: null });
    await expect(svc.removeVotes({}, "x")).rejects.toThrow(/Refusing/);
  });

  it("listing queries return cards, detail, nearby and search results", async () => {
    const v4 = "00000000-0000-7000-8000-000000000004";
    await svc.castVote({ cityId, timezone: "Asia/Almaty", voterId: v4, target: { type: "listing", id: cafeB }, value: 1 });
    const cards = await data.listingsByCategory("almaty", "en", "cafes");
    expect(cards.map((c) => c.slug)).toEqual(["test-cafe-b", "test-cafe-a"]); // B has the better score
    expect(cards[0]).toMatchObject({ neighbourhoodName: "Test Samal", up: 1, verified: false, hasVideo: false });

    const inMedeu = await data.listingsByCategory("almaty", "en", "cafes", { neighbourhoodSlug: "test-medeu" });
    expect(inMedeu.map((c) => c.slug)).toEqual(["test-cafe-a"]);

    const detail = await data.listingBySlug("almaty", "en", "test-cafe-a");
    expect(detail).toMatchObject({ name: "Test Cafe A", paidActive: false, website: null, hours: [] });
    expect(await data.listingBySlug("almaty", "en", "nope")).toBeNull();

    const near = await data.nearbyListings("almaty", "en", cafeA);
    expect(near[0].slug).toBe("test-cafe-b");
    expect(near[0].distanceM).toBeGreaterThan(2000);

    const found = await data.search("almaty", "en", "cafe b");
    expect(found.listings[0]?.slug).toBe("test-cafe-b");
    const foundN = await data.search("almaty", "en", "samal");
    expect(foundN.neighbourhoods[0]?.slug).toBe("test-samal");

    const pins = await data.mapListings("almaty", "en");
    expect(pins).toHaveLength(2);
  });

  it("hides listings in disabled categories and non-public statuses", async () => {
    await sql`UPDATE listings SET status = 'pending_review' WHERE id = ${cafeA}`;
    expect((await data.listingsByCategory("almaty", "en", "cafes")).map((c) => c.slug)).toEqual(["test-cafe-b"]);
    await sql`UPDATE listings SET status = 'live' WHERE id = ${cafeA}`;
    await sql`UPDATE city_categories SET enabled = false WHERE category_id = (SELECT id FROM categories WHERE key = 'cafes')`;
    expect(await data.listingsByCategory("almaty", "en", "cafes")).toEqual([]);
    await sql`UPDATE city_categories SET enabled = true`;
  });

  it("neighbourhood queries include counts, polygons and scores", async () => {
    const all = await nb.allNeighbourhoods("almaty", "en");
    expect(all.map((n) => [n.slug, n.listingCount])).toEqual([
      ["test-medeu", 1],
      ["test-samal", 1],
    ]);
    const detail = await nb.neighbourhoodBySlug("almaty", "en", "test-medeu");
    expect(["Polygon", "MultiPolygon"]).toContain(JSON.parse(detail!.geojson).type);
    expect(detail!.bbox[0]).toBeCloseTo(76.94, 2);
    const fc = JSON.parse(await nb.neighbourhoodsGeoJSON("almaty", "en"));
    expect(fc.features).toHaveLength(2);
    expect(fc.features[0].properties).toMatchObject({ slug: "test-medeu", count: 1 });
  });
});
