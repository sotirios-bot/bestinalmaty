/**
 * Runs before `pnpm dev`. Without DATABASE_URL it prepares the local preview
 * database (.preview-db/): applies migrations, syncs city config and adds the
 * fictional demo content once. With DATABASE_URL, or PREVIEW_DB=off, it does nothing.
 * Delete the .preview-db folder to start fresh.
 */
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { CITIES, CITY } from "@/config/cities";
import { rmSync } from "node:fs";
import { PREVIEW_DIR, previewClient, resetPreviewClient } from "@/db/preview/pglite";
import { syncCitiesWith } from "@/db/sync-cities";
import { seedDemo, type Tag } from "../seed/demo-content";

async function main() {
  if (process.env.DATABASE_URL || process.env.PREVIEW_DB === "off") return;
  const started = Date.now();
  console.log("Preparing the local preview database…");
  let pg = previewClient(PREVIEW_DIR);
  try {
    await pg.waitReady;
  } catch {
    // Usually a preview stopped mid-write. It only holds demo data, so start over.
    console.log("The preview database didn't open cleanly; recreating it (demo data only).");
    resetPreviewClient();
    rmSync(PREVIEW_DIR, { recursive: true, force: true });
    pg = previewClient(PREVIEW_DIR);
    await pg.waitReady;
  }
  const db = drizzle(pg);
  for (const t of [
    { folder: "drizzle/public", table: "__drizzle_migrations_public", schema: "public" },
    { folder: "drizzle/pii", table: "__drizzle_migrations_pii", schema: "pii" },
  ]) {
    await migrate(db, { migrationsFolder: t.folder, migrationsTable: t.table, migrationsSchema: t.schema });
  }
  await syncCitiesWith(db, CITIES);
  const tag: Tag = async (strings, ...values) => {
    const text = strings.reduce((acc, s, i) => acc + s + (i < values.length ? `$${i + 1}` : ""), "");
    return (await pg.query(text, values)).rows as never[];
  };
  // Seed once, and again when an older demo layout is found (grid "Demo area" squares, or demo places without "best for").
  const [{ n, old }] = await tag`SELECT (SELECT count(*)::int FROM listings WHERE source = 'demo') AS n, (SELECT count(*)::int FROM neighbourhoods WHERE slug LIKE 'demo-%') + (SELECT CASE WHEN count(*) BETWEEN 1 AND 50 THEN 1 ELSE 0 END FROM listings WHERE source = 'demo')::int + (SELECT CASE WHEN count(*) > 0 AND count(*) FILTER (WHERE best_for <> '{}'::jsonb) = 0 THEN 1 ELSE 0 END FROM listings WHERE source = 'demo')::int AS old`;
  if (n === 0 || old > 0) console.log(await seedDemo(tag, (v) => JSON.stringify(v), CITY));
  await pg.close();
  console.log(`✓ Local preview database ready (${((Date.now() - started) / 1000).toFixed(1)}s). Demo content is fictional.`);
}

main().catch((err) => {
  console.error("Could not prepare the local preview database. Delete the .preview-db folder and try again.");
  console.error(err);
  process.exit(1);
});
