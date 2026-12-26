import "server-only";
import { cacheLife } from "next/cache";
import { CITY } from "@/config/cities";

/**
 * The channel's latest Shorts, from YouTube's public feed of the channel's
 * Shorts list (no key, no database). Long videos are left out. The site reads
 * it every 15 minutes, so a new Short shows up on its own soon after we post it.
 */
export interface VideoCard {
  youtubeId: string;
  title: string;
  /** ISO date. */
  publishedAt: string;
}

/** YouTube keeps each channel's Shorts in a list whose id is the channel id with "UC" swapped for "UUSH". */
export const shortsFeedUrl = (channelId: string) => `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(`UUSH${channelId.slice(2)}`)}`;

const decode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");

/** Reads the Atom feed: <entry><yt:videoId>…</yt:videoId><title>…</title><published>…</published></entry>. */
export function parseChannelFeed(xml: string): VideoCard[] {
  const out: VideoCard[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const youtubeId = /<yt:videoId>\s*([\w-]{6,20})\s*<\/yt:videoId>/.exec(entry)?.[1];
    const title = /<title>([\s\S]*?)<\/title>/.exec(entry)?.[1]?.trim();
    const publishedAt = /<published>\s*([^<]+?)\s*<\/published>/.exec(entry)?.[1] ?? "";
    if (youtubeId && title) out.push({ youtubeId, title: decode(title), publishedAt });
  }
  return out;
}

async function fetchFeed(channelId: string): Promise<VideoCard[]> {
  const res = await fetch(shortsFeedUrl(channelId), { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`YouTube feed ${res.status}`);
  const videos = parseChannelFeed(await res.text());
  if (!videos.length) throw new Error("YouTube feed: no videos");
  return videos;
}

/** The newest Shorts first. Empty when the channel id isn't set or YouTube can't be reached (then retried within 5 minutes). */
export async function latestVideos(limit = 6): Promise<VideoCard[]> {
  "use cache";
  const id = CITY.youtubeChannelId;
  if (!id?.startsWith("UC")) {
    cacheLife("days");
    return [];
  }
  try {
    const videos = await fetchFeed(id);
    cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
    return videos.slice(0, limit);
  } catch {
    // Tried again after 5 minutes. Short enough to recover fast, long enough to
    // keep the pages static, so a slow YouTube never breaks a build.
    cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    return [];
  }
}
