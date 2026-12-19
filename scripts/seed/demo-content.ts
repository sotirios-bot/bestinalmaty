/**
 * Fictional demo content for local preview ("Demo Café 3", grid-square
 * "Demo area B2"). No votes, prices or reviews. Used by `pnpm seed:demo` and
 * by the local preview database.
 */
import type { CityConfig } from "@/config/cities/schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Tag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<any[]>;

const LABEL: Record<string, string> = {
  hotels: "Demo Hotel", hostels: "Demo Hostel", cafes: "Demo Café", restaurants: "Demo Restaurant", malls: "Demo Mall",
  coworking: "Demo Coworking", nightlife: "Demo Lounge", mountain: "Demo Mountain Base", spa: "Demo Spa", attractions: "Demo Museum",
};

// Deterministic pseudo-random numbers so re-runs give the same map.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** Adds (or with `remove`, deletes) the fictional demo content. Returns a summary line. */
export async function seedDemo(sql: Tag, json: (v: unknown) => unknown, city: CityConfig, remove = false): Promise<string> {
  seed = 42;
  const [c] = await sql`SELECT id FROM cities WHERE slug = ${city.slug}`;
  if (!c) throw new Error("City not in DB: run pnpm db:setup first");

  await sql`DELETE FROM listings WHERE city_id = ${c.id} AND source = 'demo'`;
  await sql`DELETE FROM neighbourhoods WHERE city_id = ${c.id} AND slug LIKE 'demo-%'`;
  await sql`DELETE FROM districts WHERE city_id = ${c.id} AND slug LIKE 'demo-%'`;
  if (remove) {
    await sql`SELECT reassign_listing_neighbourhoods(${c.id}::uuid)`;
    return "✓ demo content removed";
  }

  // 4×4 grid of demo areas around the city centre, in two demo districts.
  const [cx, cy] = city.map.center;
  const step = 0.025;
  const cols = "ABCD";
  const districts: string[] = [];
  for (const half of ["west", "east"]) {
    const [d] = await sql`
      INSERT INTO districts (id, city_id, slug, name, geom) VALUES (gen_random_uuid(), ${c.id}, ${`demo-${half}`}, ${json({ en: `Demo district (${half})` })},
        ST_Multi(ST_MakeEnvelope(${half === "west" ? cx - 2 * step : cx}, ${cy - 2 * step}, ${half === "west" ? cx : cx + 2 * step}, ${cy + 2 * step}, 4326)))
      RETURNING id`;
    districts.push(d.id);
  }
  const hasReal = (await sql`SELECT 1 FROM neighbourhoods WHERE city_id = ${c.id} AND slug NOT LIKE 'demo-%' LIMIT 1`).length > 0;
  if (!hasReal) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const w = cx - 2 * step + i * step;
        const s = cy - 2 * step + j * step;
        await sql`
          INSERT INTO neighbourhoods (id, city_id, district_id, slug, name, intro, geom, geom_source)
          VALUES (gen_random_uuid(), ${c.id}, ${districts[i < 2 ? 0 : 1]}, ${`demo-${cols[i].toLowerCase()}${j + 1}`},
            ${json({ en: `Demo area ${cols[i]}${j + 1}` })}, ${json({ en: "Fictional demo area for local preview. Real microdistrict boundaries come from OpenStreetMap." })},
            ST_Multi(ST_MakeEnvelope(${w}, ${s}, ${w + step}, ${s + step}, 4326)), 'manual')`;
      }
  }

  const cats = await sql`
    SELECT c.id, c.key FROM categories c JOIN city_categories cc ON cc.category_id = c.id AND cc.city_id = ${c.id} AND cc.enabled`;
  let n = 0;
  for (const cat of cats) {
    for (let k = 1; k <= 5; k++) {
      const lng = cx - 2 * step + rand() * 4 * step;
      const lat = cy - 2 * step + rand() * 4 * step;
      const name = `${LABEL[cat.key] ?? "Demo Place"} ${k}`;
      await sql`
        INSERT INTO listings (id, city_id, slug, status, tier, category_id, name, address, short_description, location, source, published_at)
        VALUES (gen_random_uuid(), ${c.id}, ${`demo-${cat.key}-${k}`}, 'live', 'free', ${cat.id}, ${name}, 'Demo address, not a real place',
          ${json({ en: "Fictional listing created by the local demo seed. Not a real business." })},
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326), 'demo', now())`;
      n++;
    }
  }
  return `✓ demo content: ${cats.length} categories × 5 = ${n} fictional listings${hasReal ? "" : ", 16 demo areas"}. Remove with pnpm seed:demo --remove`;
}

