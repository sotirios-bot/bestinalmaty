import "server-only";
import { cacheLife } from "next/cache";
import { CITY } from "@/config/cities";

/**
 * The channel's latest uploads, from YouTube's public channel feed (no key, no
 * database). The site reads it at most once an hour, so a new video shows up
 * on its own within the hour.
 */
export interface VideoCard {
  youtubeId: string;
  title: string;
  /** ISO date. */
  publishedAt: string;
}

const FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=";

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
  const res = await fetch(FEED + encodeURIComponent(channelId), { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`YouTube feed ${res.status}`);
  const videos = parseChannelFeed(await res.text());
  if (!videos.length) throw new Error("YouTube feed: no videos");
  return videos;
}

/** Newest first. Empty when the channel id isn't set or YouTube can't be reached (then retried within 5 minutes). */
export async function latestVideos(limit = 6): Promise<VideoCard[]> {
  "use cache";
  const id = CITY.youtubeChannelId;
  if (!id?.startsWith("UC")) {
    cacheLife("days");
    return [];
  }
  try {
    const videos = await fetchFeed(id);
    cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
    return videos.slice(0, limit);
  } catch {
    // Tried again after 5 minutes. Short enough to recover fast, long enough to
    // keep the pages static, so a slow YouTube never breaks a build.
    cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    return [];
  }
}
