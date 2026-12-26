import "server-only";
import type { CityConfig } from "@/config/cities";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { GUIDE_PATHS } from "@/lib/nav";
import { localeUrls, xmlEscape } from "./site";

/** Every public page. The site has no database: the list is the pages themselves. */
export const SITE_PATHS = ["/", ...GUIDE_PATHS, "/videos", "/for-business", "/about", "/contact", "/sitemap"];
/** Legal drafts exist in English only: one URL each, no language versions. */
const ENGLISH_ONLY = ["/privacy", "/terms"];

export function sitemapXml(city: CityConfig, origin: string): string {
  // Drafts are noindex, so they stay out of the sitemap until the lawyer approves them.
  const list = [...SITE_PATHS.map((path) => ({ path, englishOnly: false })), ...(city.legalDraft ? [] : ENGLISH_ONLY.map((path) => ({ path, englishOnly: true })))];
  const multi = city.locales.length > 1;
  const urls = list.flatMap((e) => {
    const versions = localeUrls(origin, city, e.path).filter((v) => !e.englishOnly || v.locale === city.defaultLocale);
    return versions.map(({ url }) => {
      const parts = [`<loc>${xmlEscape(url)}</loc>`];
      // Every language version lists itself and the others; x-default is English.
      if (multi && versions.length > 1) {
        for (const alt of versions) parts.push(`<xhtml:link rel="alternate" hreflang="${LANGUAGE_TAG[alt.locale]}" href="${xmlEscape(alt.url)}"/>`);
        parts.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(versions.find((v) => v.locale === city.defaultLocale)!.url)}"/>`);
      }
      return `<url>${parts.join("")}</url>`;
    });
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}
