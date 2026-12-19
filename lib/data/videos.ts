import "server-only";
import { sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { tags } from "@/lib/cache-tags";
import { one, rows } from "./sql";

export interface VideoCard {
  id: string;
  slug: string;
  youtubeId: string;
  title: string;
  publishedAt: Date;
  durationS: number;
  thumbnailUrl: string | null;
}

const VISIBLE = sql`NOT v.hidden AND (NOT v.is_short OR v.not_short)`;

function cardSelect(citySlug: string) {
  return sql`
    SELECT v.id, v.slug, v.youtube_id AS "youtubeId", v.title, v.published_at AS "publishedAt",
      v.duration_s AS "durationS", v.thumbnail_url AS "thumbnailUrl"
    FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug}`;
}

export async function latestVideos(citySlug: string, opts: { limit?: number } = {}): Promise<VideoCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos(citySlug));
  return rows<VideoCard>(sql`${cardSelect(citySlug)} WHERE ${VISIBLE} ORDER BY v.published_at DESC LIMIT ${opts.limit ?? 48}`);
}

export interface VideoDetail extends VideoCard {
  description: string;
}

export async function videoBySlug(citySlug: string, slug: string): Promise<VideoDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos(citySlug));
  return (await one<VideoDetail>(sql`
    SELECT v.id, v.slug, v.youtube_id AS "youtubeId", v.title, v.published_at AS "publishedAt",
      v.duration_s AS "durationS", v.thumbnail_url AS "thumbnailUrl", v.description
    FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug}
    WHERE ${VISIBLE} AND v.slug = ${slug}`)) ?? null;
}

export async function videoSlugs(citySlug: string): Promise<{ slug: string; publishedAt: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos(citySlug));
  return rows(sql`SELECT v.slug, v.published_at AS "publishedAt" FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug} WHERE ${VISIBLE}`);
}
