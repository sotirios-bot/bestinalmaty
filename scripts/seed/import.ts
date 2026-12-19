/**
 * Seed importer. Finds places in Google Places, confirms each in 2GIS, and adds
 * every confirmed place as a listing waiting in /admin/review. Writes a CSV of
 * everything it saw (data/seed/) so skipped places can be checked too.
 *
 *   pnpm seed:import --categories cafes,hotels [--grid 3]
 *
 * Only verified facts are stored: name, address, coordinates, phone, website.
 * Refuses to run until the owner has approved docs/DATA_SOURCES.md
 * (SEED_TERMS_APPROVED=yes) and both API keys are set.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import postgres from "postgres";
import { CITY } from "@/config/cities";
import { normaliseKzPhone } from "@/lib/content/phone";
import { slugify } from "@/lib/listings/input";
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
  const city = CITY;
  const categories = (arg("categories") ?? city.categories.join(",")).split(",").filter((c) => city.categories.includes(c as never));
  const cells = grid(city.bounds, Number(arg("grid", "3")));

  const sql = postgres(url, { max: 1, onnotice: () => {} });
  const [c] = await sql<{ id: string }[]>`SELECT id FROM cities WHERE slug = ${city.slug}`;
  if (!c) throw new Error("City not in DB: run pnpm db:sync-cities");
  const cats = new Map((await sql<{ id: string; key: string }[]>`SELECT id, key FROM categories`).map((r) => [r.key, r.id]));

  const seen = new Set<string>();
  const csv: string[] = ["category,decision,reason,name,address,lat,lng,phone,google_id,twogis_id,twogis_name,name_similarity,distance_m"];
  const stats: Record<string, number> = { google: 0, added: 0, skipped: 0, already: 0 };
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
              const cell2 = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
              csv.push([cat, d.decision, d.reason, g.name, g.address, g.lat, g.lng, g.phone, g.id, d.twogis?.id, d.twogis?.name, d.nameSimilarity, d.distanceM].map(cell2).join(","));
              if (d.decision !== "import" || !cats.has(cat)) {
                stats.skipped++;
                continue;
              }
              const exists = await sql`SELECT 1 FROM listings WHERE city_id = ${c.id}
                AND (source_place_ids->>'google' = ${g.id} OR source_place_ids->>'2gis' = ${d.twogis?.id ?? ""}) LIMIT 1`;
              if (exists.length) {
                stats.already++;
                continue;
              }
              const base = slugify(g.name);
              const taken = new Set((await sql<{ slug: string }[]>`SELECT slug FROM listings WHERE city_id = ${c.id} AND (slug = ${base} OR slug LIKE ${base + "-%"})`).map((r) => r.slug));
              let slug = base;
              for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
              const ids = { google: g.id, ...(d.twogis ? { "2gis": d.twogis.id } : {}) };
              await sql`INSERT INTO listings (city_id, slug, status, tier, claimed, category_id, name, address, location, phone, website, source, source_place_ids, last_verified_at)
                VALUES (${c.id}, ${slug}, 'pending_review', 'free', false, ${cats.get(cat)!}, ${g.name}, ${g.address},
                  ST_SetSRID(ST_MakePoint(${g.lng}, ${g.lat}), 4326), ${normaliseKzPhone(g.phone)}, ${g.website ?? null}, 'google', ${sql.json(ids)}, now())`;
              stats.added++;
            }
            if (token) await new Promise((r) => setTimeout(r, 2000)); // Google needs a moment before the next page
          } while (token && pages < 3);
        }
      }
    }
  } finally {
    mkdirSync("data/seed", { recursive: true });
    const file = `data/seed/seed-${city.slug}-${new Date().toISOString().slice(0, 19).replace(/:/g, "")}.csv`;
    writeFileSync(file, csv.join("\n") + "\n");
    console.log(`✓ ${JSON.stringify(stats)}\n  CSV: ${file}\n  Approve or reject the new places at /admin/review`);
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
