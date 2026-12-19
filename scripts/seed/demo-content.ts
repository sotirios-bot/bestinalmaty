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

/** Marks preview areas so they can be told apart from real imported boundaries. */
export const PREVIEW_MARK = "Approximate area for the local preview";

/**
 * Almaty's best-known visitor areas, with approximate centre points.
 * Names and locations are public geography, not business data.
 */
export const PREVIEW_AREAS: { slug: string; name: string; lng: number; lat: number; note: string }[] = [
  { slug: "golden-square", name: "Golden Square", lng: 76.946, lat: 43.25, note: "The leafy old centre between Abay, Dostyk and Zheltoksan, with theatres, cafés and boutique hotels." },
  { slug: "republic-square", name: "Republic Square", lng: 76.9455, lat: 43.2385, note: "The main square and the Independence Monument, close to the Abay Opera and Ballet Theatre." },
  { slug: "arbat", name: "Arbat (Zhibek Zholy)", lng: 76.944, lat: 43.262, note: "The pedestrian street with street musicians, artists and shops." },
  { slug: "panfilov-park", name: "Panfilov Park", lng: 76.956, lat: 43.2585, note: "The park around the wooden Ascension Cathedral and the war memorial." },
  { slug: "green-bazaar", name: "Green Bazaar", lng: 76.953, lat: 43.266, note: "The city's best-known covered market and the streets around it." },
  { slug: "central-park", name: "Central Park", lng: 76.969, lat: 43.26, note: "The large city park with a lake, rides and the zoo nearby." },
  { slug: "kok-tobe", name: "Kok-Tobe", lng: 76.976, lat: 43.233, note: "The hill with city views, reached by cable car or road." },
  { slug: "samal", name: "Samal", lng: 76.955, lat: 43.232, note: "Residential microdistricts close to the centre, with malls and offices." },
  { slug: "koktem", name: "Koktem", lng: 76.933, lat: 43.229, note: "Quiet residential microdistricts south of Abay Avenue." },
  { slug: "esentai", name: "Esentai & Al-Farabi", lng: 76.928, lat: 43.219, note: "The business strip along Al-Farabi Avenue with towers, malls and hotels." },
  { slug: "botanical-garden", name: "Botanical Garden", lng: 76.915, lat: 43.223, note: "The area around the Main Botanical Garden." },
  { slug: "gorny-gigant", name: "Gorny Gigant", lng: 76.955, lat: 43.211, note: "Leafy hillside streets in the south of the city." },
  { slug: "remizovka", name: "Remizovka", lng: 76.969, lat: 43.208, note: "The road towards the mountains, lined with restaurants." },
  { slug: "sairan", name: "Sairan Lake", lng: 76.868, lat: 43.24, note: "The lake and promenade in the west of the city." },
  { slug: "first-presidents-park", name: "First President's Park", lng: 76.884, lat: 43.188, note: "A large park with fountains and mountain views in the south-west." },
  { slug: "medeu", name: "Medeu", lng: 77.059, lat: 43.1575, note: "The high-altitude ice rink in the Medeu gorge, and the road up to Shymbulak." },
  { slug: "shymbulak", name: "Shymbulak", lng: 77.0806, lat: 43.1283, note: "The ski resort above Medeu, reached by gondola." },
  { slug: "almaty-1", name: "Almaty-1 Station", lng: 76.95, lat: 43.342, note: "The main long-distance railway station in the north of the city." },
  { slug: "airport", name: "Airport", lng: 77.04, lat: 43.352, note: "The area around Almaty International Airport." },
];

/** Ray casting on the first ring of a MULTIPOLYGON WKT. */
function pointInWkt(wkt: string, x: number, y: number): boolean {
  const m = wkt.match(/\(\(\(([^)]+)\)/);
  if (!m) return false;
  const ring = m[1].split(",").map((p) => p.trim().split(/\s+/).map(Number));
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Deterministic pseudo-random numbers so re-runs give the same map.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** Adds (or with `remove`, deletes) the fictional demo content. Returns a summary line. */
export async function seedDemo(sql: Tag, json: (v: unknown) => unknown, city: CityConfig, remove = false): Promise<string> {
  seed = 42;
  const [c] = await sql`SELECT id FROM cities WHERE slug = ${city.slug}`;
  if (!c) throw new Error("City not in DB: run pnpm db:setup first");

  await sql`DELETE FROM listings WHERE city_id = ${c.id} AND source = 'demo'`;
  await sql`DELETE FROM neighbourhoods WHERE city_id = ${c.id} AND (slug LIKE 'demo-%' OR intro->>'en' LIKE ${PREVIEW_MARK + "%"})`;
  await sql`DELETE FROM districts WHERE city_id = ${c.id} AND slug LIKE 'demo-%'`;
  if (remove) {
    await sql`SELECT reassign_listing_neighbourhoods(${c.id}::uuid)`;
    return "✓ demo content removed";
  }

  // Well-known areas, with approximate centres. Their shapes are Voronoi cells
  // around those centres, so they're rough and marked "estimated".
  const hasReal = (await sql`SELECT 1 FROM neighbourhoods WHERE city_id = ${c.id} LIMIT 1`).length > 0;
  const areas = city.slug === "almaty" ? PREVIEW_AREAS : [];
  if (!hasReal && areas.length) {
    const [cx, cy] = city.map.center;
    const [w, s, e, n] = [Math.max(city.bounds[0], cx - 0.2), Math.max(city.bounds[1], cy - 0.13), Math.min(city.bounds[2], cx + 0.2), Math.min(city.bounds[3], cy + 0.13)];
    const cells = await sql`
      WITH b AS (SELECT ST_MakeEnvelope(${w}, ${s}, ${e}, ${n}, 4326) AS g),
           v AS (SELECT (ST_Dump(ST_VoronoiPolygons(ST_GeomFromText(${`MULTIPOINT(${areas.map((a) => `${a.lng} ${a.lat}`).join(",")})`}, 4326), 0, (SELECT g FROM b)))).geom AS cell)
      SELECT ST_AsText(ST_Multi(ST_Intersection(v.cell, b.g))) AS wkt
      FROM v, b`;
    for (const a of areas) {
      const cell = (cells as { wkt: string }[]).find((x) => x.wkt && pointInWkt(x.wkt, a.lng, a.lat));
      if (!cell) continue;
      await sql`
        INSERT INTO neighbourhoods (id, city_id, slug, name, intro, geom, geom_source)
        VALUES (gen_random_uuid(), ${c.id}, ${a.slug}, ${json({ en: a.name })}, ${json({ en: `${PREVIEW_MARK}. ${a.note}` })},
          ST_GeomFromText(${cell.wkt}, 4326), 'estimated')`;
    }
  }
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
        await sql`
          INSERT INTO listings (id, city_id, slug, status, tier, category_id, name, address, short_description, location, source, published_at)
          VALUES (gen_random_uuid(), ${c.id}, ${`demo-${cat.key}-${k}`}, 'live', 'free', ${cat.id}, ${`${LABEL[cat.key] ?? "Demo Place"} ${k}`}, 'Demo address, not a real place',
            ${json({ en: "Fictional listing created by the local demo seed. Not a real business." })},
            ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326), 'demo', now())`;
        n++;
      }
    }
  }
  await sql`SELECT reassign_listing_neighbourhoods(${c.id}::uuid)`;
  return `✓ demo content: ${n} fictional listings in ${cats.length} categories${hasReal ? "" : `, ${areas.length} areas`}. Remove with pnpm seed:demo --remove`;
}

