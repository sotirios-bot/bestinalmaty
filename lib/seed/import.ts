import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { listings, seedCandidates, seedRuns } from "@/db/schema/public";
import { normaliseKzPhone } from "@/lib/content/phone";
import { slugify } from "@/lib/listings/input";

/**
 * Imports an approved seed run: every non-excluded "import" candidate becomes
 * a `seeded`, free, unclaimed listing. Only verified facts are stored (name,
 * address, coordinates, phone); no descriptions, ratings or reviews.
 * Places already imported (same Google or 2GIS id) are skipped.
 */
export async function importSeedRun(runId: string): Promise<number> {
  const db = getDb();
  const [run] = await db.select().from(seedRuns).where(eq(seedRuns.id, runId)).limit(1);
  if (!run || run.status !== "approved") throw new Error("Run is not approved");
  const cands = await db.select().from(seedCandidates).where(and(eq(seedCandidates.runId, runId), eq(seedCandidates.decision, "import"), eq(seedCandidates.excluded, false)));
  const cats = (await db.execute(sql`SELECT id, key FROM categories`)) as unknown as { id: string; key: string }[];
  const catId = new Map(cats.map((c) => [c.key, c.id]));
  let imported = 0;
  for (const c of cands) {
    const exists = (await db.execute(sql`
      SELECT 1 FROM listings WHERE city_id = ${run.cityId}
        AND (source_place_ids->>'google' = ${c.googlePlaceId} OR source_place_ids->>'2gis' = ${c.twogisId}) LIMIT 1`)) as unknown as unknown[];
    if (exists.length || !catId.has(c.categoryKey)) continue;
    const base = slugify(c.name);
    const taken = (await db.execute(sql`SELECT slug FROM listings WHERE city_id = ${run.cityId} AND (slug = ${base} OR slug LIKE ${base + "-%"})`)) as unknown as { slug: string }[];
    const set = new Set(taken.map((t) => t.slug));
    let slug = base;
    for (let i = 2; set.has(slug); i++) slug = `${base}-${i}`;
    await db.insert(listings).values({
      cityId: run.cityId,
      slug,
      status: "seeded",
      tier: "free",
      claimed: false,
      categoryId: catId.get(c.categoryKey)!,
      name: c.name,
      address: c.address,
      location: `SRID=4326;POINT(${c.lng} ${c.lat})`,
      phone: normaliseKzPhone(c.phone),
      website: c.website,
      source: "google",
      sourcePlaceIds: { ...(c.googlePlaceId ? { google: c.googlePlaceId } : {}), ...(c.twogisId ? { "2gis": c.twogisId } : {}) },
      lastVerifiedAt: run.createdAt,
      publishedAt: new Date(),
    });
    imported++;
  }
  await db.update(seedRuns).set({ status: "imported", importedAt: new Date(), stats: { ...run.stats, imported } }).where(eq(seedRuns.id, runId));
  return imported;
}
