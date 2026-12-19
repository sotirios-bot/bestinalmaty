/**
 * Fictional demo content for local preview ("Demo Café 3"). No prices or reviews. Used by `pnpm seed:demo` and
 * by the local preview database.
 */
import type { CityConfig } from "@/config/cities/schema";
import { neighbourhoodList } from "@/content";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Tag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<any[]>;

const LABEL: Record<string, string> = {
  hotels: "Demo Hotel", hostels: "Demo Hostel", cafes: "Demo Café", restaurants: "Demo Restaurant", malls: "Demo Mall",
  coworking: "Demo Coworking", nightlife: "Demo Lounge", mountain: "Demo Mountain Base", spa: "Demo Spa", attractions: "Demo Museum",
};


const BEST_FOR: Record<string, string> = {
  hotels: "Demo: first-time visitors, business trips", hostels: "Demo: backpackers, solo travellers", cafes: "Demo: breakfast, laptop work",
  restaurants: "Demo: Kazakh dinners, groups", malls: "Demo: rainy days, families", coworking: "Demo: remote workers",
  nightlife: "Demo: live music, late evenings", mountain: "Demo: skiing, hiking", spa: "Demo: winter evenings", attractions: "Demo: families, photos",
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
  if (remove) {
    await sql`SELECT reassign_listing_neighbourhoods(${c.id}::uuid)`;
    return "✓ demo content removed";
  }

  // Demo places sit around the centres of the curated neighbourhoods (created by db:setup).
  const areas = neighbourhoodList(city.slug);
  const centres = areas.length ? areas : [{ lng: city.map.center[0], lat: city.map.center[1] }];

  const cats = await sql`
    SELECT c.id, c.key FROM categories c JOIN city_categories cc ON cc.category_id = c.id AND cc.city_id = ${c.id} AND cc.enabled`;
  // One or two places per category in every area (mountain places only up in the mountains).
  const MOUNTAIN_AREAS = new Set(["medeu", "shymbulak", "gorny-gigant", "remizovka", "kok-tobe"]);
  let n = 0;
  for (const cat of cats) {
    const spots = (areas.length ? areas : centres.map((x, i) => ({ ...x, slug: `centre-${i}` }))).filter((a) => cat.key !== "mountain" || !areas.length || MOUNTAIN_AREAS.has(a.slug));
    let k = 0;
    for (const at of spots) {
      const count = 1 + Math.floor(rand() * 2);
      for (let j = 0; j < count; j++) {
        k++;
        const lng = at.lng + (rand() - 0.5) * 0.006;
        const lat = at.lat + (rand() - 0.5) * 0.005;
        // Every 4th demo place shows the Verified look (badge, website, WhatsApp), so the preview has both kinds.
        const verified = k % 4 === 1;
        const stars = cat.key === "hotels" ? 2 + Math.floor(rand() * 4) : null;
        const [row] = await sql`
          INSERT INTO listings (id, city_id, slug, status, tier, claimed, paid_until, category_id, name, address, short_description, best_for, star_rating, location, source, published_at)
          VALUES (gen_random_uuid(), ${c.id}, ${`demo-${cat.key}-${k}`}, 'live', ${verified ? "paid" : "free"}, ${verified}, ${verified ? new Date(Date.now() + 10 * 365 * 864e5).toISOString() : null},
            ${cat.id}, ${`${LABEL[cat.key] ?? "Demo Place"} ${k}`}, 'Demo address, not a real place',
            ${json({ en: "Fictional listing created by the local demo seed. Not a real business." })}, ${json({ en: BEST_FOR[cat.key] ?? "Demo" })}, ${stars},
            ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326), 'demo', now())
          RETURNING id`;
        if (verified) {
          await sql`
            INSERT INTO listing_profiles (listing_id, long_description, whatsapp)
            VALUES (${row.id}, ${json({ en: "Demo verified profile. This text, the website and the WhatsApp number are placeholders, not a real business." })}, '+70000000000')`;
          await sql`UPDATE listings SET website = 'https://example.com/' WHERE id = ${row.id}`;
        }
        n++;
      }
    }
  }
  await sql`SELECT reassign_listing_neighbourhoods(${c.id}::uuid)`;
  return `✓ demo content: ${n} fictional listings in ${cats.length} categories. Remove with pnpm seed:demo --remove`;
}

