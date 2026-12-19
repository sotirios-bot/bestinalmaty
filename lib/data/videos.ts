import "server-only";
import { sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { tags } from "@/lib/cache-tags";
import { loc } from "./listings";
import { one, rows } from "./sql";

export interface VideoCard {
  id: string;
  slug: string;
  youtubeId: string;
  title: string;
  publishedAt: Date;
  durationS: number;
  thumbnailUrl: string | null;
  places: { slug: string; name: string }[];
}

const VISIBLE = sql`NOT v.hidden AND (NOT v.is_short OR v.not_short)`;

function cardSelect(citySlug: string) {
  return sql`
    SELECT v.id, v.slug, v.youtube_id AS "youtubeId", v.title, v.published_at AS "publishedAt",
      v.duration_s AS "durationS", v.thumbnail_url AS "thumbnailUrl",
      coalesce((SELECT json_agg(json_build_object('slug', l.slug, 'name', l.name) ORDER BY vt.start_s NULLS LAST)
        FROM video_tags vt JOIN listings l ON l.id = vt.listing_id AND l.status IN ('seeded','live')
        WHERE vt.video_id = v.id), '[]'::json) AS places
    FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug}`;
}

export async function latestVideos(
  citySlug: string,
  opts: { limit?: number; neighbourhoodSlug?: string; categoryKey?: string } = {},
): Promise<VideoCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos(citySlug));
  return rows<VideoCard>(sql`${cardSelect(citySlug)}
    WHERE ${VISIBLE}
    ${opts.neighbourhoodSlug ? sql`AND EXISTS (SELECT 1 FROM video_tags vt
        LEFT JOIN listings l ON l.id = vt.listing_id
        JOIN neighbourhoods n ON n.id = coalesce(vt.neighbourhood_id, l.neighbourhood_id)
        WHERE vt.video_id = v.id AND n.slug = ${opts.neighbourhoodSlug})` : sql``}
    ${opts.categoryKey ? sql`AND EXISTS (SELECT 1 FROM video_tags vt JOIN listings l ON l.id = vt.listing_id
        JOIN categories c ON c.id = l.category_id WHERE vt.video_id = v.id AND c.key = ${opts.categoryKey})` : sql``}
    ORDER BY v.published_at DESC LIMIT ${opts.limit ?? 48}`);
}

export interface VideoDetail extends VideoCard {
  description: string;
  tagged: {
    listings: { slug: string; name: string; categoryKey: string; startS: number | null; lng: number; lat: number; neighbourhoodName: string | null }[];
    neighbourhoods: { slug: string; name: string; startS: number | null }[];
  };
}

export async function videoBySlug(citySlug: string, locale: string, slug: string): Promise<VideoDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos(citySlug), tags.listings(citySlug));
  const base = await one<VideoDetail>(sql`${cardSelect(citySlug)} WHERE ${VISIBLE} AND v.slug = ${slug}`);
  if (!base) return null;
  const description = await one<{ description: string }>(sql`SELECT description FROM videos WHERE id = ${base.id}`);
  const [listings, neighbourhoods] = await Promise.all([
    rows<VideoDetail["tagged"]["listings"][number]>(sql`
      SELECT l.slug, l.name, c.key AS "categoryKey", vt.start_s AS "startS", ST_X(l.location) AS lng, ST_Y(l.location) AS lat,
        ${loc(sql`n.name`, locale)} AS "neighbourhoodName"
      FROM video_tags vt JOIN listings l ON l.id = vt.listing_id AND l.status IN ('seeded','live')
      JOIN categories c ON c.id = l.category_id LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
      WHERE vt.video_id = ${base.id} ORDER BY vt.start_s NULLS LAST`),
    rows<VideoDetail["tagged"]["neighbourhoods"][number]>(sql`
      SELECT n.slug, ${loc(sql`n.name`, locale)} AS name, vt.start_s AS "startS"
      FROM video_tags vt JOIN neighbourhoods n ON n.id = vt.neighbourhood_id
      WHERE vt.video_id = ${base.id} ORDER BY vt.start_s NULLS LAST`),
  ]);
  return { ...base, description: description?.description ?? "", tagged: { listings, neighbourhoods } };
}

export async function videoSlugs(citySlug: string): Promise<{ slug: string; publishedAt: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos(citySlug));
  return rows(sql`SELECT v.slug, v.published_at AS "publishedAt" FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug} WHERE ${VISIBLE}`);
}
