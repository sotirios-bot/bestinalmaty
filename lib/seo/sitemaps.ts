import "server-only";
import type { CityConfig } from "@/config/cities";
import { categoriesFor } from "@/lib/data/city";
import { publicListingSlugs } from "@/lib/data/listings";
import { neighbourhoodSlugs } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { GUIDE_PATHS } from "@/lib/nav";
import { localeUrls, xmlEscape } from "./site";

interface Entry { path: string; lastmod?: Date | string | null; englishOnly?: boolean; video?: { youtubeId: string; title: string; thumb: string; publishedAt: Date; durationS: number } }

const STATIC = ["/", ...GUIDE_PATHS, "/n", "/videos", "/for-business", "/about", "/contact", "/sitemap"];
/** Legal drafts exist in English only: one URL each, no language versions. */
const ENGLISH_ONLY = ["/privacy", "/terms"];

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
    // Drafts are noindex, so they stay out of the sitemap until the lawyer approves them.
    ...(city.legalDraft ? [] : ENGLISH_ONLY.map((path) => ({ path, englishOnly: true }))),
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
  const urls = list.flatMap((e) => {
    const versions = localeUrls(origin, city, e.path).filter((v) => !e.englishOnly || v.locale === city.defaultLocale);
    return versions.map(({ url }) => {
      const parts = [`<loc>${xmlEscape(url)}</loc>`];
      if (e.lastmod) parts.push(`<lastmod>${new Date(e.lastmod).toISOString()}</lastmod>`);
      // Every language version lists itself and the others; x-default is English.
      if (multi && versions.length > 1) {
        for (const alt of versions) parts.push(`<xhtml:link rel="alternate" hreflang="${LANGUAGE_TAG[alt.locale]}" href="${xmlEscape(alt.url)}"/>`);
        parts.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(versions.find((v) => v.locale === city.defaultLocale)!.url)}"/>`);
      }
      if (e.video)
        parts.push(
          `<video:video><video:thumbnail_loc>${xmlEscape(e.video.thumb)}</video:thumbnail_loc><video:title>${xmlEscape(e.video.title)}</video:title>` +
            `<video:description>${xmlEscape(e.video.title)}</video:description><video:player_loc>https://www.youtube-nocookie.com/embed/${e.video.youtubeId}</video:player_loc>` +
            `<video:duration>${Math.max(1, Math.min(28800, e.video.durationS))}</video:duration><video:publication_date>${new Date(e.video.publishedAt).toISOString()}</video:publication_date></video:video>`,
        );
      return `<url>${parts.join("")}</url>`;
    });
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls.join("\n")}\n</urlset>\n`;
}
