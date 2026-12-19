/**
 * LOCAL PREVIEW ONLY. When `next dev` runs without DATABASE_URL, the app uses
 * PGlite: real Postgres (with PostGIS) compiled to WebAssembly, stored in
 * .preview-db/ and filled with fictional demo content by `pnpm dev`.
 * Never used by `next build`, tests or production.
 */
import { PGlite } from "@electric-sql/pglite";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { unaccent } from "@electric-sql/pglite/contrib/unaccent";
import { postgis } from "@electric-sql/pglite-postgis";
import { drizzle } from "drizzle-orm/pglite";

export const PREVIEW_DIR = process.env.PREVIEW_DB_DIR || ".preview-db";

/** True for `next dev` without a database, unless PREVIEW_DB=off. */
export function previewDbEnabled(): boolean {
  return !process.env.DATABASE_URL && process.env.NODE_ENV === "development" && process.env.PREVIEW_DB !== "off";
}

const g = globalThis as unknown as { __biaPglite?: PGlite };

/** One PGlite per process (survives hot reloads, which would otherwise open the folder twice). */
export function previewClient(dir = PREVIEW_DIR): PGlite {
  return (g.__biaPglite ??= new PGlite(dir, { extensions: { postgis, pg_trgm, unaccent, citext } }));
}

/**
 * Drizzle over PGlite, made to behave like the postgres-js driver the app
 * uses: `execute()` returns the rows array (PGlite returns `{ rows }`).
 */
export function previewDrizzle<S extends Record<string, unknown>>(schema: S, dir = PREVIEW_DIR) {
  const db = drizzle(previewClient(dir), { schema });
  const patch = (target: { execute: (...a: never[]) => Promise<unknown> }) => {
    const exec = target.execute.bind(target);
    target.execute = (async (...a: never[]) => {
      const r = (await exec(...a)) as { rows?: unknown[] };
      return r && Array.isArray(r.rows) ? r.rows : r;
    }) as typeof target.execute;
  };
  patch(db as never);
  const tx = db.transaction.bind(db);
  db.transaction = ((fn: (t: unknown) => Promise<unknown>, config?: unknown) =>
    tx(async (t) => {
      patch(t as never);
      return fn(t);
    }, config as never)) as typeof db.transaction;
  return db;
}
