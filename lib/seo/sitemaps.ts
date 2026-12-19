import "server-only";
import type { CityConfig } from "@/config/cities";
import { categoriesFor } from "@/lib/data/city";
import { categoryNeighbourhoodPairs, publicListingSlugs } from "@/lib/data/listings";
import { neighbourhoodSlugs } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";
import { localeUrls, xmlEscape } from "./site";

export const SITEMAPS = ["pages", "categories", "listings", "neighbourhoods", "videos"] as const;
export type SitemapName = (typeof SITEMAPS)[number];

interface Entry { path: string; lastmod?: Date | string | null; video?: { youtubeId: string; title: string; thumb: string; publishedAt: Date; durationS: number } }

const STATIC = ["/", "/map", "/n", "/leaderboards", "/videos", "/for-business", "/collaborate", "/about", "/contact", "/privacy", "/terms"];

async function entries(city: CityConfig, name: SitemapName): Promise<Entry[]> {
  switch (name) {
    case "pages":
      return STATIC.map((path) => ({ path }));
    case "categories": {
      const [cats, pairs] = await Promise.all([categoriesFor(city), categoryNeighbourhoodPairs(city.slug, city.defaultLocale, 3)]);
      return [
        ...cats.filter((c) => c.count > 0).map((c) => ({ path: `/c/${c.key}` })),
        ...pairs.map((p) => ({ path: `/c/${p.categoryKey}/${p.neighbourhoodSlug}` })),
      ];
    }
    case "listings":
      return (await publicListingSlugs(city.slug)).map((l) => ({ path: `/p/${l.slug}`, lastmod: l.updatedAt }));
    case "neighbourhoods":
      return (await neighbourhoodSlugs(city.slug)).map((n) => ({ path: `/n/${n.slug}`, lastmod: n.updatedAt }));
    case "videos":
      return (await latestVideos(city.slug, { limit: 1000 })).map((v) => ({
        path: `/videos/${v.slug}`,
        lastmod: v.publishedAt,
        video: { youtubeId: v.youtubeId, title: v.title, thumb: v.thumbnailUrl ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`, publishedAt: v.publishedAt, durationS: v.durationS },
      }));
  }
}

export async function sitemapXml(city: CityConfig, origin: string, name: SitemapName): Promise<string> {
  const list = await entries(city, name);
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

export function sitemapIndexXml(origin: string): string {
  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITEMAPS.map((n) => `<sitemap><loc>${origin}/sitemaps/${n}.xml</loc><lastmod>${now}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`;
}
