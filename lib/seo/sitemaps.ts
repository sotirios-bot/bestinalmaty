import "server-only";
import type { CityConfig } from "@/config/cities";
import { categoriesFor } from "@/lib/data/city";
import { publicListingSlugs } from "@/lib/data/listings";
import { neighbourhoodSlugs } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";
import { localeUrls, xmlEscape } from "./site";

interface Entry { path: string; lastmod?: Date | string | null; video?: { youtubeId: string; title: string; thumb: string; publishedAt: Date; durationS: number } }

const STATIC = ["/", "/n", "/videos", "/for-business", "/collaborate", "/about", "/contact", "/privacy", "/terms"];

/** Every public page in one list. */
async function entries(city: CityConfig): Promise<Entry[]> {
  const [cats, listings, nbs, videos] = await Promise.all([
    categoriesFor(city),
    publicListingSlugs(city.slug),
    neighbourhoodSlugs(city.slug),
    latestVideos(city.slug, { limit: 1000 }),
  ]);
  return [
    ...STATIC.map((path) => ({ path })),
    ...cats.filter((c) => c.count > 0).map((c) => ({ path: `/c/${c.key}` })),
    ...nbs.map((n) => ({ path: `/n/${n.slug}`, lastmod: n.updatedAt })),
    ...listings.map((l) => ({ path: `/p/${l.slug}`, lastmod: l.updatedAt })),
    ...videos.map((v) => ({
      path: `/videos/${v.slug}`,
      lastmod: v.publishedAt,
      video: { youtubeId: v.youtubeId, title: v.title, thumb: v.thumbnailUrl ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`, publishedAt: v.publishedAt, durationS: v.durationS },
    })),
  ];
}

export async function sitemapXml(city: CityConfig, origin: string): Promise<string> {
  const list = await entries(city);
  const multi = city.locales.length > 1;
  const urls = list.flatMap((e) =>
    localeUrls(origin, city, e.path).map(({ url }) => {
      const parts = [`<loc>${xmlEscape(url)}</loc>`];
      if (e.lastmod) parts.push(`<lastmod>${new Date(e.lastmod).toISOString()}</lastmod>`);
      if (multi) for (const alt of localeUrls(origin, city, e.path)) parts.push(`<xhtml:link rel="alternate" hreflang="${alt.locale}" href="${xmlEscape(alt.url)}"/>`);
      if (e.video)
        parts.push(
          `<video:video><video:thumbnail_loc>${xmlEscape(e.video.thumb)}</video:thumbnail_loc><video:title>${xmlEscape(e.video.title)}</video:title>` +
            `<video:description>${xmlEscape(e.video.title)}</video:description><video:player_loc>https://www.youtube-nocookie.com/embed/${e.video.youtubeId}</video:player_loc>` +
            `<video:duration>${Math.max(1, Math.min(28800, e.video.durationS))}</video:duration><video:publication_date>${new Date(e.video.publishedAt).toISOString()}</video:publication_date></video:video>`,
        );
      return `<url>${parts.join("")}</url>`;
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls.join("\n")}\n</urlset>\n`;
}
