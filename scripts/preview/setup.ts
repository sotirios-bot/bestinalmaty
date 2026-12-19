/**
 * Runs before `pnpm dev`. Without DATABASE_URL it prepares the local preview
 * database (.preview-db/): applies migrations, syncs city config and adds the
 * fictional demo content once. With DATABASE_URL, or PREVIEW_DB=off, it does nothing.
 * Delete the .preview-db folder to start fresh.
 */
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { CITIES, requireCity } from "@/config/cities";
import { PREVIEW_DIR, previewClient } from "@/db/preview/pglite";
import { syncCitiesWith } from "@/db/sync-cities";
import { seedDemo, type Tag } from "../seed/demo-content";

async function main() {
  if (process.env.DATABASE_URL || process.env.PREVIEW_DB === "off") return;
  const started = Date.now();
  console.log("Preparing the local preview database…");
  const pg = previewClient(PREVIEW_DIR);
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
  const [{ n }] = await tag`SELECT count(*)::int AS n FROM listings WHERE source = 'demo'`;
  if (n === 0) console.log(await seedDemo(tag, (v) => JSON.stringify(v), requireCity(process.env.DEFAULT_CITY ?? "almaty")));
  await pg.close();
  console.log(`✓ Local preview database ready (${((Date.now() - started) / 1000).toFixed(1)}s). Demo content is fictional.`);
}

main().catch((err) => {
  console.error("Could not prepare the local preview database. Delete the .preview-db folder and try again.");
  console.error(err);
  process.exit(1);
});
