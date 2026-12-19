import postgres from "postgres";
import { CITIES } from "@/config/cities";
import { runMigrations } from "@/db/migrate";
import { syncCities } from "@/db/sync-cities";

export const TEST_DB = process.env.TEST_DATABASE_URL;

/** Wipes and migrates the disposable test database, and points the app's DB clients at it. */
export async function resetTestDb() {
  if (!TEST_DB) throw new Error("TEST_DATABASE_URL not set");
  process.env.DATABASE_URL = TEST_DB;
  process.env.PII_DATABASE_URL = TEST_DB;
  const sql = postgres(TEST_DB, { max: 1, onnotice: () => {} });
  await sql.unsafe(`DROP SCHEMA IF EXISTS pii CASCADE; DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;`);
  await sql.end();
  await runMigrations({ DATABASE_URL: TEST_DB, PII_DATABASE_URL: TEST_DB } as unknown as NodeJS.ProcessEnv);
  await syncCities(TEST_DB, CITIES, { neighbourhoods: false });
}

/** A square polygon (EWKT MultiPolygon) around a point, ±d degrees. */
export function square(lng: number, lat: number, d: number): string {
  const r = [
    [lng - d, lat - d],
    [lng + d, lat - d],
    [lng + d, lat + d],
    [lng - d, lat + d],
    [lng - d, lat - d],
  ]
    .map(([x, y]) => `${x} ${y}`)
    .join(", ");
  return `SRID=4326;MULTIPOLYGON(((${r})))`;
}

export const point = (lng: number, lat: number) => `SRID=4326;POINT(${lng} ${lat})`;
