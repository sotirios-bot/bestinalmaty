/**
 * Imports the reviewed boundary GeoJSON into the database, then reassigns every
 * listing from its pin and writes a coverage report.
 *
 *   pnpm boundaries:import --city almaty [--points]
 *
 * --points also turns neighbourhoods mapped only as points into estimated areas
 * (Voronoi cells inside their district, outside mapped polygons), marked
 * geom_source = 'estimated' so admins can review or redraw them.
 * Existing neighbourhoods missing from the file are kept and listed in the report.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import postgres from "postgres";
import { v7 as uuid } from "uuid";
import { requireCity } from "@/config/cities";
import { bboxToEwkt } from "@/lib/geo/bbox";
import type { BoundaryFeatureProps } from "@/lib/geo/osm";
import { slugify } from "@/lib/listings/input";

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
type FC = { features: GeoJSON.Feature<GeoJSON.Geometry, BoundaryFeatureProps>[] };
const read = (p: string): FC => (existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as FC) : { features: [] });

function uniqueSlugger() {
  const used = new Set<string>();
  return (name: string) => {
    const base = slugify(name);
    let s = base;
    for (let i = 2; used.has(s); i++) s = `${base}-${i}`;
    used.add(s);
    return s;
  };
}

const names = (p: BoundaryFeatureProps) => {
  const out: Record<string, string> = { en: p.nameEn ?? p.name };
  if (p.nameRu ?? p.name) out.ru = p.nameRu ?? p.name;
  if (p.nameKk) out.kk = p.nameKk;
  return out;
};

async function main() {
  const city = requireCity(arg("city") ?? process.env.DEFAULT_CITY ?? "almaty");
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  // --dir reads the three files from another folder (tests, experiments).
  const dir = arg("dir");
  const at = (p: string) => (dir ? join(dir, basename(p)) : p);
  const districts = read(at(city.districtsGeoJSON));
  const polys = read(at(city.neighbourhoodsGeoJSON));
  const points = read(at(city.neighbourhoodsGeoJSON.replace(/\.geojson$/, "-points.geojson")));
  if (!districts.features.length && !polys.features.length) throw new Error(`No features in ${city.districtsGeoJSON} / ${city.neighbourhoodsGeoJSON}. Run pnpm boundaries:fetch first.`);

  const [{ id: cid }] = await sql<{ id: string }[]>`SELECT id FROM cities WHERE slug = ${city.slug}`;
  const bounds = bboxToEwkt(city.bounds);
  const geom = (g: unknown) => sql`ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(g)}), 4326)), 3))`;

  const report: string[] = [`# Boundary coverage: ${city.name}`, "", `Generated ${new Date().toISOString()}.`, ""];
  await sql.begin(async (tx) => {
    const dSlug = uniqueSlugger();
    for (const f of districts.features) {
      const slug = dSlug(f.properties.nameEn ?? f.properties.name);
      await tx`
        INSERT INTO districts (id, city_id, slug, name, osm_id, geom)
        VALUES (${uuid()}, ${cid}, ${slug}, ${sql.json(names(f.properties))}, ${f.properties.osmId}, ${geom(f.geometry)})
        ON CONFLICT (city_id, slug) DO UPDATE SET name = EXCLUDED.name, osm_id = EXCLUDED.osm_id, geom = EXCLUDED.geom, updated_at = now()`;
    }

    const nSlug = uniqueSlugger();
    const seen: string[] = [];
    for (const f of polys.features) {
      if (f.geometry.type !== "MultiPolygon" && f.geometry.type !== "Polygon") continue;
      const slug = nSlug(f.properties.nameEn ?? f.properties.name);
      seen.push(slug);
      await tx`
        INSERT INTO neighbourhoods (id, city_id, slug, name, osm_id, geom, geom_source)
        VALUES (${uuid()}, ${cid}, ${slug}, ${sql.json(names(f.properties))}, ${f.properties.osmId}, ${geom(f.geometry)}, 'osm')
        ON CONFLICT (city_id, slug) DO UPDATE SET name = neighbourhoods.name || EXCLUDED.name, osm_id = EXCLUDED.osm_id,
          geom = CASE WHEN neighbourhoods.geom_source = 'manual' THEN neighbourhoods.geom ELSE EXCLUDED.geom END, updated_at = now()`;
    }

    if (process.argv.includes("--points")) {
      let estimated = 0;
      for (const f of points.features) {
        if (f.geometry.type !== "Point") continue;
        const [lng, lat] = f.geometry.coordinates;
        const [inside] = await tx`SELECT 1 FROM neighbourhoods WHERE city_id = ${cid} AND geom_source <> 'estimated' AND ST_Contains(geom, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326))`;
        if (inside) continue;
        const slug = nSlug(f.properties.nameEn ?? f.properties.name);
        seen.push(slug);
        await tx`CREATE TEMP TABLE IF NOT EXISTS _pts (slug text, name jsonb, osm_id bigint, pt geometry) ON COMMIT DROP`;
        await tx`INSERT INTO _pts VALUES (${slug}, ${sql.json(names(f.properties))}, ${f.properties.osmId}, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326))`;
        estimated++;
      }
      if (estimated) {
        // Voronoi cells per district, clipped to the district and to the city bounds, minus mapped polygons.
        await tx`
          WITH d AS (SELECT id, geom FROM districts WHERE city_id = ${cid}),
          pts AS (SELECT p.*, d.id AS district_id FROM _pts p JOIN d ON ST_Contains(d.geom, p.pt)),
          cells AS (
            SELECT pts.district_id, (ST_Dump(ST_VoronoiPolygons(ST_Collect(pts.pt), 0, (SELECT geom FROM d WHERE d.id = pts.district_id)))).geom AS cell
            FROM pts GROUP BY pts.district_id),
          mapped AS (SELECT coalesce(ST_Union(geom), 'SRID=4326;POLYGON EMPTY'::geometry) AS g FROM neighbourhoods WHERE city_id = ${cid} AND geom_source <> 'estimated'),
          shaped AS (
            SELECT pts.slug, pts.name, pts.osm_id, pts.district_id,
              ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Difference(ST_Intersection(ST_Intersection(c.cell, d.geom), ${bounds}::geometry), (SELECT g FROM mapped))), 3)) AS geom
            FROM pts JOIN cells c ON c.district_id = pts.district_id AND ST_Contains(c.cell, pts.pt) JOIN d ON d.id = pts.district_id)
          INSERT INTO neighbourhoods (id, city_id, district_id, slug, name, osm_id, geom, geom_source)
          SELECT gen_random_uuid(), ${cid}, district_id, slug, name, osm_id, geom, 'estimated' FROM shaped WHERE NOT ST_IsEmpty(geom)
          ON CONFLICT (city_id, slug) DO UPDATE SET geom = CASE WHEN neighbourhoods.geom_source = 'manual' THEN neighbourhoods.geom ELSE EXCLUDED.geom END,
            district_id = EXCLUDED.district_id, updated_at = now()`;
      }
      report.push(`Estimated areas from points: ${estimated} (geom_source = 'estimated', review in /admin/neighbourhoods).`, "");
    }

    // District for each neighbourhood: largest overlap.
    await tx`
      UPDATE neighbourhoods n SET district_id = (
        SELECT d.id FROM districts d WHERE d.city_id = n.city_id AND ST_Intersects(d.geom, n.geom)
        ORDER BY ST_Area(ST_Intersection(d.geom, n.geom)) DESC LIMIT 1)
      WHERE n.city_id = ${cid}`;

    const missing = await tx<{ slug: string }[]>`SELECT slug FROM neighbourhoods WHERE city_id = ${cid} AND NOT (slug = ANY(${seen}::text[]))`;
    if (missing.length) report.push(`Kept, not in the file (manual or removed from OSM): ${missing.map((m) => m.slug).join(", ")}`, "");
  });

  const [{ changed }] = await sql<{ changed: number }[]>`SELECT reassign_listing_neighbourhoods(${cid}::uuid) AS changed`;
  const [cov] = await sql<{ cityKm2: number; coveredKm2: number; overlapKm2: number; n: number; d: number; estimated: number }[]>`
    WITH b AS (SELECT ${bounds}::geometry AS g),
    nb AS (SELECT geom, geom_source FROM neighbourhoods WHERE city_id = ${cid}),
    ov AS (SELECT coalesce(sum(ST_Area(ST_Intersection(a.geom, c.geom)::geography)), 0) AS a FROM nb a, nb c WHERE a.geom < c.geom AND ST_Overlaps(a.geom, c.geom))
    SELECT round((ST_Area((SELECT g FROM b)::geography) / 1e6)::numeric, 1)::float AS "cityKm2",
      round((coalesce(ST_Area(ST_Intersection((SELECT ST_Union(geom) FROM nb), (SELECT g FROM b))::geography), 0) / 1e6)::numeric, 1)::float AS "coveredKm2",
      round(((SELECT a FROM ov) / 1e6)::numeric, 2)::float AS "overlapKm2",
      (SELECT count(*)::int FROM nb) AS n, (SELECT count(*)::int FROM districts WHERE city_id = ${cid}) AS d,
      (SELECT count(*)::int FROM nb WHERE geom_source = 'estimated') AS estimated`;
  const flags = await sql<{ flag: string | null; n: number }[]>`SELECT neighbourhood_flag AS flag, count(*)::int AS n FROM listings WHERE city_id = ${cid} GROUP BY 1 ORDER BY 1 NULLS FIRST`;
  report.push(
    `| Measure | Value |`,
    `|---|---|`,
    `| Districts | ${cov.d} |`,
    `| Neighbourhoods | ${cov.n} (${cov.estimated} estimated) |`,
    `| City bounding box | ${cov.cityKm2} km² |`,
    `| Covered by neighbourhoods | ${cov.coveredKm2} km² (${cov.cityKm2 ? Math.round((cov.coveredKm2 / cov.cityKm2) * 100) : 0}% of the box; the box includes land outside the city) |`,
    `| Overlap between neighbourhoods | ${cov.overlapKm2} km² |`,
    `| Listings reassigned now | ${changed} |`,
    ...flags.map((f) => `| Listings with flag ${f.flag ?? "inside a polygon"} | ${f.n} |`),
    "",
    "Listings flagged `nearest` are in a gap but within 300 m of a neighbourhood; `none` need an admin (see /admin/listings?filter=flagged).",
    "",
    "Boundary data © OpenStreetMap contributors, ODbL 1.0.",
  );
  const out = join(dir ?? dirname(city.neighbourhoodsGeoJSON), "coverage.md");
  writeFileSync(out, report.join("\n") + "\n");
  console.log(report.join("\n"));
  console.log(`\n✓ report written to ${out}`);
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
