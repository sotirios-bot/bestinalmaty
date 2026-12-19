import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { previewDbEnabled, previewDrizzle } from "./preview/pglite";
import * as piiSchema from "./schema/pii";
import * as publicSchema from "./schema/public";

/**
 * Two connections on purpose: `db` for public data, `piiDb` for personal data.
 * Today both point at the same Neon database (PII_DATABASE_URL falls back to
 * DATABASE_URL). If the lawyer requires in-country storage, point
 * PII_DATABASE_URL at a Kazakhstan-hosted Postgres and run the pii migrations there.
 * Never join across the two in SQL; join in application code by id.
 */
function connect(url: string | undefined, name: string) {
  if (!url) throw new Error(`${name} is not set`);
  // Neon's pooled endpoint (PgBouncer, transaction mode) does not support prepared statements.
  return postgres(url, { prepare: false, max: Number(process.env.DB_POOL_MAX ?? 5) });
}

const globalForDb = globalThis as unknown as {
  __biaSql?: ReturnType<typeof postgres>;
  __biaPiiSql?: ReturnType<typeof postgres>;
};

function publicSql() {
  return (globalForDb.__biaSql ??= connect(process.env.DATABASE_URL, "DATABASE_URL"));
}
function piiSql() {
  const url = process.env.PII_DATABASE_URL || process.env.DATABASE_URL;
  if (url === process.env.DATABASE_URL) return publicSql();
  return (globalForDb.__biaPiiSql ??= connect(url, "PII_DATABASE_URL"));
}

let _db: ReturnType<typeof drizzle<typeof publicSchema>> | undefined;
let _piiDb: ReturnType<typeof drizzle<typeof piiSchema>> | undefined;

/** Lazily connected so builds without a database still work for static pages. */
export function getDb() {
  if (!_db && previewDbEnabled()) _db = previewDrizzle(publicSchema) as unknown as typeof _db;
  return (_db ??= drizzle(publicSql(), { schema: publicSchema }));
}
export function getPiiDb() {
  if (!_piiDb && previewDbEnabled()) _piiDb = previewDrizzle(piiSchema) as unknown as typeof _piiDb;
  return (_piiDb ??= drizzle(piiSql(), { schema: piiSchema }));
}

/** A database is reachable: a real one, or the local preview one. */
export function hasDatabase(): boolean {
  return !!process.env.DATABASE_URL || previewDbEnabled();
}
