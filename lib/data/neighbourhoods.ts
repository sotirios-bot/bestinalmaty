import "server-only";
import { sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { tags } from "@/lib/cache-tags";
import { loc } from "./listings";
import { one, rows } from "./sql";

export interface NeighbourhoodCard {
  id: string;
  slug: string;
  name: string;
  districtSlug: string | null;
  districtName: string | null;
  listingCount: number;
  up: number;
  down: number;
  score: number | null;
  monthUp: number;
  monthDown: number;
  monthScore: number | null;
  lng: number;
  lat: number;
}

function cardSelect(citySlug: string, locale: string) {
  return sql`
    SELECT n.id, n.slug, ${loc(sql`n.name`, locale)} AS name,
      d.slug AS "districtSlug", ${loc(sql`d.name`, locale)} AS "districtName",
      (SELECT count(*)::int FROM listings l
        JOIN city_categories cc ON cc.city_id = l.city_id AND cc.category_id = l.category_id AND cc.enabled
        WHERE l.neighbourhood_id = n.id AND l.status IN ('seeded','live')) AS "listingCount",
      coalesce(t.up, 0) AS up, coalesce(t.down, 0) AS down, t.score,
      coalesce(m.up, 0) AS "monthUp", coalesce(m.down, 0) AS "monthDown", m.score AS "monthScore",
      ST_X(ST_PointOnSurface(n.geom)) AS lng, ST_Y(ST_PointOnSurface(n.geom)) AS lat
    FROM neighbourhoods n
    JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug}
    LEFT JOIN districts d ON d.id = n.district_id
    LEFT JOIN vote_tallies t ON t.target_type = 'neighbourhood' AND t.target_id = n.id
    LEFT JOIN vote_tallies_monthly m ON m.target_type = 'neighbourhood' AND m.target_id = n.id
      AND m.month_key = to_char(now() AT TIME ZONE ci.timezone, 'YYYY-MM')`;
}

export async function allNeighbourhoods(citySlug: string, locale: string): Promise<NeighbourhoodCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug), tags.listings(citySlug), tags.votes(citySlug));
  return rows<NeighbourhoodCard>(sql`${cardSelect(citySlug, locale)} ORDER BY "districtName" NULLS LAST, name`);
}

export async function topNeighbourhoods(citySlug: string, locale: string, limit = 6): Promise<NeighbourhoodCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug), tags.votes(citySlug));
  return rows<NeighbourhoodCard>(sql`${cardSelect(citySlug, locale)} WHERE t.score IS NOT NULL
    ORDER BY t.score DESC, t.up DESC LIMIT ${limit}`);
}

export interface NeighbourhoodDetail extends NeighbourhoodCard {
  intro: string | null;
  /** GeoJSON geometry string */
  geojson: string;
  bbox: [number, number, number, number];
}

export async function neighbourhoodBySlug(citySlug: string, locale: string, slug: string): Promise<NeighbourhoodDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug), tags.votes(citySlug));
  const row = await one<NeighbourhoodDetail & { xmin: number; ymin: number; xmax: number; ymax: number }>(sql`
    SELECT x.*, ST_AsGeoJSON(ST_SimplifyPreserveTopology(nn.geom, 0.00005), 6) AS geojson,
      ST_XMin(nn.geom) AS xmin, ST_YMin(nn.geom) AS ymin, ST_XMax(nn.geom) AS xmax, ST_YMax(nn.geom) AS ymax,
      ${loc(sql`nn.intro`, locale)} AS intro
    FROM (${cardSelect(citySlug, locale)} WHERE n.slug = ${slug}) x
    JOIN neighbourhoods nn ON nn.id = x.id`);
  if (!row) return null;
  const { xmin, ymin, xmax, ymax, ...rest } = row;
  return { ...rest, bbox: [xmin, ymin, xmax, ymax] };
}

/** Listing counts per category in a neighbourhood. */
export async function categoryCountsIn(citySlug: string, neighbourhoodId: string): Promise<Record<string, number>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  const res = await rows<{ key: string; count: number }>(sql`
    SELECT c.key, count(*)::int AS count FROM listings l JOIN categories c ON c.id = l.category_id
    JOIN city_categories cc ON cc.city_id = l.city_id AND cc.category_id = c.id AND cc.enabled
    WHERE l.neighbourhood_id = ${neighbourhoodId} AND l.status IN ('seeded','live') GROUP BY c.key`);
  return Object.fromEntries(res.map((r) => [r.key, r.count]));
}

/**
 * Simplified polygons for the map, as a GeoJSON FeatureCollection with name,
 * slug, listing count and vote score on each feature.
 */
export async function neighbourhoodsGeoJSON(citySlug: string, locale: string): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.neighbourhoods(citySlug), tags.listings(citySlug), tags.votes(citySlug));
  const row = await one<{ fc: string }>(sql`
    SELECT json_build_object('type', 'FeatureCollection', 'features', coalesce(json_agg(json_build_object(
      'type', 'Feature',
      'id', row_number,
      'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(geom, 0.0001), 5)::json,
      'properties', json_build_object('slug', slug, 'name', name, 'count', count, 'score', score)
    )), '[]'::json))::text AS fc
    FROM (
      SELECT row_number() OVER (ORDER BY n.slug) AS row_number, n.geom, n.slug, ${loc(sql`n.name`, locale)} AS name,
        (SELECT count(*) FROM listings l WHERE l.neighbourhood_id = n.id AND l.status IN ('seeded','live')) AS count,
        round(t.score) AS score
      FROM neighbourhoods n JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug}
      LEFT JOIN vote_tallies t ON t.target_type = 'neighbourhood' AND t.target_id = n.id
    ) s`);
  return row?.fc ?? '{"type":"FeatureCollection","features":[]}';
}

export async function districtsWithNeighbourhoods(citySlug: string, locale: string) {
  const list = await allNeighbourhoods(citySlug, locale);
  const groups = new Map<string, { slug: string | null; name: string | null; items: NeighbourhoodCard[] }>();
  for (const n of list) {
    const key = n.districtSlug ?? "_";
    if (!groups.has(key)) groups.set(key, { slug: n.districtSlug, name: n.districtName, items: [] });
    groups.get(key)!.items.push(n);
  }
  return [...groups.values()];
}

export async function neighbourhoodSlugs(citySlug: string): Promise<{ slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.neighbourhoods(citySlug));
  return rows(sql`SELECT n.slug, n.updated_at AS "updatedAt" FROM neighbourhoods n JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug} ORDER BY n.slug`);
}

export async function neighbourhoodCardsBySlugs(citySlug: string, locale: string, slugs: string[]): Promise<NeighbourhoodCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug), tags.votes(citySlug));
  if (!slugs.length) return [];
  return rows<NeighbourhoodCard>(sql`${cardSelect(citySlug, locale)} WHERE n.slug IN (${sql.join(slugs.map((s) => sql`${s}`), sql`, `)})`);
}

export async function trendingNeighbourhoods(citySlug: string, locale: string, limit = 10, minVotes = 3): Promise<NeighbourhoodCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug), tags.votes(citySlug));
  return rows<NeighbourhoodCard>(sql`${cardSelect(citySlug, locale)} WHERE coalesce(m.up, 0) + coalesce(m.down, 0) >= ${minVotes}
    ORDER BY m.score DESC NULLS LAST, coalesce(m.up, 0) DESC LIMIT ${limit}`);
}
