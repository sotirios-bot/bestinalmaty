import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { videos } from "@/db/schema/public";
import type { CityConfig } from "@/config/cities";
import { cityId } from "@/lib/data/city";
import { slugify } from "@/lib/listings/input";

const API = "https://www.googleapis.com/youtube/v3";

/** ISO 8601 duration (PT1H2M3S) → seconds. */
export function parseDuration(iso: string): number {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return 0;
  const [, d, h, mi, s] = m.map((x) => Number(x ?? 0));
  return d * 86400 + h * 3600 + mi * 60 + s;
}

/** Shorts are videos at or under the city's limit. Admins can override per video ("not a Short"). */
export const isShortDuration = (seconds: number, max: number) => seconds > 0 && seconds <= max;

async function yt<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", process.env.YOUTUBE_API_KEY!);
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`YouTube ${path} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json() as Promise<T>;
}

interface VideoItem {
  id: string;
  snippet: { title: string; description: string; publishedAt: string; thumbnails: Record<string, { url: string }> };
  contentDetails: { duration: string };
  status?: { privacyStatus: string };
}

/** Syncs the channel's public uploads. Titles, descriptions and durations come straight from YouTube. */
export async function syncYoutube(city: CityConfig): Promise<{ skipped?: string; seen: number; inserted: number; updated: number }> {
  if (!process.env.YOUTUBE_API_KEY) return { skipped: "YOUTUBE_API_KEY not set", seen: 0, inserted: 0, updated: 0 };
  if (!city.youtubeChannelId) return { skipped: "youtubeChannelId not set", seen: 0, inserted: 0, updated: 0 };
  const cid = await cityId(city.slug);
  const ch = await yt<{ items: { contentDetails: { relatedPlaylists: { uploads: string } } }[] }>("channels", { part: "contentDetails", ...(city.youtubeChannelId.startsWith("@") ? { forHandle: city.youtubeChannelId } : { id: city.youtubeChannelId }) });
  const uploads = ch.items[0]?.contentDetails.relatedPlaylists.uploads;
  if (!uploads) throw new Error("Channel has no uploads playlist");

  const ids: string[] = [];
  let pageToken = "";
  for (let page = 0; page < 40; page++) {
    const pl = await yt<{ items: { contentDetails: { videoId: string } }[]; nextPageToken?: string }>("playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: "50", ...(pageToken ? { pageToken } : {}) });
    ids.push(...pl.items.map((i) => i.contentDetails.videoId));
    if (!pl.nextPageToken) break;
    pageToken = pl.nextPageToken;
  }

  let inserted = 0;
  let updated = 0;
  const db = getDb();
  for (let i = 0; i < ids.length; i += 50) {
    const batch = await yt<{ items: VideoItem[] }>("videos", { part: "snippet,contentDetails,status", id: ids.slice(i, i + 50).join(",") });
    for (const v of batch.items) {
      if (v.status && v.status.privacyStatus !== "public") continue;
      const durationS = parseDuration(v.contentDetails.duration);
      const thumbs = v.snippet.thumbnails;
      const thumbnailUrl = (thumbs.maxres ?? thumbs.standard ?? thumbs.high ?? thumbs.medium ?? thumbs.default)?.url ?? null;
      const values = {
        title: v.snippet.title.slice(0, 300),
        description: v.snippet.description.slice(0, 10000),
        publishedAt: new Date(v.snippet.publishedAt),
        durationS,
        thumbnailUrl,
        isShort: isShortDuration(durationS, city.shortsMaxSeconds),
        syncedAt: new Date(),
      };
      const [existing] = await db.select({ id: videos.id }).from(videos).where(and(eq(videos.cityId, cid), eq(videos.youtubeId, v.id))).limit(1);
      if (existing) {
        await db.update(videos).set(values).where(eq(videos.id, existing.id));
        updated++;
      } else {
        // Slug is fixed at first sight so URLs never change when a title is edited.
        const slug = `${slugify(v.snippet.title).slice(0, 70).replace(/-+$/, "") || "video"}-${v.id.slice(0, 6).toLowerCase().replace(/[^a-z0-9]/g, "x")}`;
        await db.insert(videos).values({ cityId: cid, youtubeId: v.id, slug, ...values }).onConflictDoNothing();
        inserted++;
      }
    }
  }
  // Videos removed or made private on YouTube disappear from the site (kept for tags in case they return).
  if (ids.length) {
    await db.execute(sql`UPDATE videos SET hidden = true WHERE city_id = ${cid} AND NOT (youtube_id = ANY(${ids}::text[])) AND NOT hidden`);
  }
  return { seen: ids.length, inserted, updated };
}
