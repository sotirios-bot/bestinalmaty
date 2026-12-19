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
      ST_X(ST_PointOnSurface(n.geom)) AS lng, ST_Y(ST_PointOnSurface(n.geom)) AS lat
    FROM neighbourhoods n
    JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug}
    LEFT JOIN districts d ON d.id = n.district_id`;
}

export async function allNeighbourhoods(citySlug: string, locale: string): Promise<NeighbourhoodCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug), tags.listings(citySlug));
  return rows<NeighbourhoodCard>(sql`${cardSelect(citySlug, locale)} ORDER BY "districtName" NULLS LAST, name`);
}

export async function topNeighbourhoods(citySlug: string, locale: string, limit = 6): Promise<NeighbourhoodCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug));
  // Busiest first.
  return rows<NeighbourhoodCard>(sql`SELECT * FROM (${cardSelect(citySlug, locale)}) x ORDER BY "listingCount" DESC, name LIMIT ${limit}`);
}

export interface NeighbourhoodDetail extends NeighbourhoodCard {
  intro: string | null;
}

export async function neighbourhoodBySlug(citySlug: string, locale: string, slug: string): Promise<NeighbourhoodDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.neighbourhoods(citySlug));
  return (await one<NeighbourhoodDetail>(sql`
    SELECT x.*, ${loc(sql`nn.intro`, locale)} AS intro
    FROM (${cardSelect(citySlug, locale)} WHERE n.slug = ${slug}) x
    JOIN neighbourhoods nn ON nn.id = x.id`)) ?? null;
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

