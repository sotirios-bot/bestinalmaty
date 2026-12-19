/**
 * Seed importer, dry run. Finds places in Google Places and confirms each in
 * 2GIS, then writes a seed run (for admin approval in /admin/seed) and a CSV.
 *
 *   pnpm seed:dry-run --city almaty --categories cafes,hotels [--grid 4]
 *
 * Refuses to run until the owner has approved docs/DATA_SOURCES.md
 * (SEED_TERMS_APPROVED=yes) and both API keys are set.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import { requireCity } from "@/config/cities";
import { cities, seedCandidates, seedRuns } from "@/db/schema/public";
import { decide, type SourcePlace } from "@/lib/seed/match";
import { CATEGORY_QUERIES, googleTextSearch, grid, twogisNear } from "@/lib/seed/sources";

const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

async function main() {
  if (process.env.SEED_TERMS_APPROVED !== "yes") throw new Error("The owner must approve docs/DATA_SOURCES.md first (set SEED_TERMS_APPROVED=yes).");
  const gKey = process.env.GOOGLE_PLACES_API_KEY;
  const tKey = process.env.TWOGIS_API_KEY;
  if (!gKey || !tKey) throw new Error("GOOGLE_PLACES_API_KEY and TWOGIS_API_KEY are required.");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const city = requireCity(arg("city", process.env.DEFAULT_CITY ?? "almaty")!);
  const categories = (arg("categories") ?? city.categories.join(",")).split(",").filter((c) => city.categories.includes(c as never));
  const cells = grid(city.bounds, Number(arg("grid", "3")));

  const client = postgres(url, { max: 1, onnotice: () => {} });
  const db = drizzle(client);
  const [c] = await db.select({ id: cities.id }).from(cities).where(eq(cities.slug, city.slug));
  if (!c) throw new Error("City not in DB: run pnpm db:sync-cities");
  const [run] = await db.insert(seedRuns).values({ cityId: c.id, categories, status: "dry_run" }).returning();

  const seen = new Set<string>();
  const csv: string[] = ["category,decision,reason,name,address,lat,lng,phone,google_id,twogis_id,twogis_name,name_similarity,distance_m"];
  const stats: Record<string, number> = { google: 0, import: 0, skip: 0 };
  try {
    for (const cat of categories) {
      for (const q of CATEGORY_QUERIES[cat] ?? []) {
        for (const cell of cells) {
          let token: string | undefined;
          let pages = 0;
          do {
            const { places, next } = await googleTextSearch(q, cell, gKey, token);
            token = next;
            pages++;
            for (const g of places) {
              if (seen.has(g.id)) continue;
              seen.add(g.id);
              stats.google++;
              const twogis: SourcePlace[] = g.businessStatus === "OPERATIONAL" ? await twogisNear(g.name, g, tKey) : [];
              const d = decide(g, twogis);
              stats[d.decision]++;
              stats[`reason_${d.reason}`] = (stats[`reason_${d.reason}`] ?? 0) + 1;
              await db.insert(seedCandidates).values({
                runId: run.id,
                categoryKey: cat,
                name: g.name,
                address: g.address,
                lat: g.lat,
                lng: g.lng,
                phone: g.phone ?? null,
                website: g.website ?? null,
                googlePlaceId: g.id,
                twogisId: d.twogis?.id ?? null,
                nameSimilarity: d.nameSimilarity,
                distanceM: d.distanceM,
                decision: d.decision,
                reason: d.reason,
              });
              const cell2 = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
              csv.push([cat, d.decision, d.reason, g.name, g.address, g.lat, g.lng, g.phone, g.id, d.twogis?.id, d.twogis?.name, d.nameSimilarity, d.distanceM].map(cell2).join(","));
            }
            if (token) await new Promise((r) => setTimeout(r, 2000)); // Google needs a moment before the next page
          } while (token && pages < 3);
        }
      }
    }
    await db.update(seedRuns).set({ stats }).where(eq(seedRuns.id, run.id));
    mkdirSync("data/seed", { recursive: true });
    const file = `data/seed/seed-${city.slug}-${new Date().toISOString().slice(0, 10)}-${run.id.slice(0, 8)}.csv`;
    writeFileSync(file, csv.join("\n") + "\n");
    console.log(`✓ dry run ${run.id}: ${JSON.stringify(stats)}\n  CSV: ${file}\n  Review and approve it at /admin/seed`);
  } catch (err) {
    await db.update(seedRuns).set({ status: "failed", error: String(err).slice(0, 1000), stats }).where(eq(seedRuns.id, run.id));
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
