import type { CityConfig, Locale } from "@/config/cities/schema";

export type RouteDecision = { kind: "rewrite"; locale: Locale; pathname: string } | { kind: "redirect"; pathname: string; status: 308 };

/**
 * Maps a public URL to the internal route `/{locale}/...`.
 *
 * - The default locale has no prefix: `/c/cafes` → `/en/c/cafes`.
 * - Other enabled locales are prefixed: `/ru/c/cafes` → `/ru/c/cafes`.
 * - A prefixed default locale redirects to the unprefixed URL (one canonical URL).
 */
export function decideRoute(site: Pick<CityConfig, "locales" | "defaultLocale">, pathname: string): RouteDecision {
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0] as Locale | undefined;
  if (first && site.locales.includes(first)) {
    const rest = segments.slice(1).join("/");
    if (first === site.defaultLocale) return { kind: "redirect", pathname: "/" + rest, status: 308 };
    return { kind: "rewrite", locale: first, pathname: internalPath(first, rest) };
  }
  return { kind: "rewrite", locale: site.defaultLocale, pathname: internalPath(site.defaultLocale, segments.join("/")) };
}

function internalPath(locale: string, rest: string): string {
  return `/${locale}${rest ? "/" + rest : ""}`;
}

/** Public path for a locale, the inverse of the rewrite. Used by links and hreflang. */
export function publicPath(site: Pick<CityConfig, "defaultLocale">, locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : "/" + path;
  if (locale === site.defaultLocale) return clean;
  return `/${locale}${clean === "/" ? "" : clean}`;
}
