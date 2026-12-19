import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CITIES } from "@/config/cities";
import { runMigrations } from "@/db/migrate";
import { syncCities } from "@/db/sync-cities";

/**
 * Runs only when TEST_DATABASE_URL points at a disposable PostGIS database
 * (CI provides one). It drops and recreates the schemas.
 */
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("database (PostGIS)", () => {
  let sql: ReturnType<typeof postgres>;

  beforeAll(async () => {
    sql = postgres(url!, { max: 1, onnotice: () => {} });
    await sql.unsafe(`DROP SCHEMA IF EXISTS pii CASCADE; DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;`);
    await runMigrations({ DATABASE_URL: url } as unknown as NodeJS.ProcessEnv);
  }, 60_000);

  afterAll(async () => {
    await sql?.end();
  });

  it("applies migrations idempotently, with PostGIS and the pii schema", async () => {
    await runMigrations({ DATABASE_URL: url } as unknown as NodeJS.ProcessEnv);
    const [{ v }] = await sql`select postgis_version() as v`;
    expect(v).toMatch(/^3\./);
    const tables = await sql`select table_schema || '.' || table_name as t from information_schema.tables where table_schema in ('public','pii') order by 1`;
    expect(tables.map((r) => r.t)).toEqual(
      expect.arrayContaining(["public.cities", "public.categories", "public.city_categories", "pii.people", "pii.sessions", "pii.verification_codes", "pii.consents"]),
    );
  });

  it("keeps personal data out of the public schema", async () => {
    // A business's phone (listing or seed candidate) is its public contact, not personal data.
    const cols = await sql`select table_name, column_name from information_schema.columns where table_schema = 'public' and column_name in ('email','phone','name_full','ip') and table_name not in ('listings','seed_candidates')`;
    expect(cols).toHaveLength(0);
  });

  it("syncs city configs idempotently and keeps admin category toggles", async () => {
    await syncCities(url!, CITIES);
    await syncCities(url!, CITIES);
    const [city] = await sql`select slug, ST_IsValid(bounds) as valid, ST_SRID(bounds) as srid from cities where slug = 'almaty'`;
    expect(city).toMatchObject({ slug: "almaty", valid: true, srid: 4326 });
    const [{ n }] = await sql`select count(*)::int as n from city_categories cc join cities c on c.id = cc.city_id where c.slug = 'almaty' and enabled`;
    expect(n).toBe(CITIES[0].categories.length);

    // An admin turns nightlife off; a normal sync must not undo that.
    await sql`update city_categories set enabled = false where category_id = (select id from categories where key = 'nightlife')`;
    await syncCities(url!, CITIES);
    const [{ enabled }] = await sql`select enabled from city_categories where category_id = (select id from categories where key = 'nightlife')`;
    expect(enabled).toBe(false);

    // ...unless explicitly reset from config.
    await syncCities(url!, CITIES, { resetCategoryToggles: true });
    const [{ enabled: reset }] = await sql`select enabled from city_categories where category_id = (select id from categories where key = 'nightlife')`;
    expect(reset).toBe(true);
  });

  it("can answer spatial questions about a city", async () => {
    const [{ inside }] = await sql`select ST_Contains(bounds, ST_SetSRID(ST_MakePoint(76.9286, 43.2389), 4326)) as inside from cities where slug = 'almaty'`;
    expect(inside).toBe(true);
  });
});
