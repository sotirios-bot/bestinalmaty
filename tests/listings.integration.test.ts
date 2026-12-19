import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { point, resetTestDb, square, TEST_DB } from "./helpers/db";

describe.skipIf(!TEST_DB)("listings and neighbourhoods (PostGIS)", () => {
  let sql: ReturnType<typeof postgres>;
  let cityId: string;
  let medeu: string;
  let samal: string;
  let cafeA: string;
  // Imported after DATABASE_URL points at the test database.
  let data: typeof import("@/lib/data/listings");
  let nb: typeof import("@/lib/data/neighbourhoods");

  beforeAll(async () => {
    await resetTestDb();
    sql = postgres(TEST_DB!, { max: 1, onnotice: () => {} });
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
    await sql`INSERT INTO listings (id, city_id, slug, status, category_id, name, address, location, source)
      VALUES (gen_random_uuid(), ${cityId}, 'test-cafe-b', 'live', ${cafes}, 'Test Cafe B', 'Test street 2', ${point(76.981, 43.231)}, 'admin')`;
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

  it("listing queries return cards, detail, nearby and search results", async () => {
    const cards = await data.listingsByCategory("almaty", "en", "cafes");
    expect(cards.map((c) => c.slug)).toEqual(["test-cafe-a", "test-cafe-b"]); // A–Z when none is verified
    expect(cards[1]).toMatchObject({ neighbourhoodName: "Test Samal", verified: false });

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

  it("neighbourhood queries include counts and polygons", async () => {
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
