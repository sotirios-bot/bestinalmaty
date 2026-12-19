import type { CityConfig, Locale } from "@/config/cities/schema";

export interface RoutingEnv {
  /** Slug used when the host matches no city (previews, localhost). */
  defaultCity: string;
  /** True only on the production deployment. Enables strict host matching. */
  isProduction: boolean;
}

export type RouteDecision =
  | { kind: "rewrite"; city: CityConfig; locale: Locale; pathname: string }
  | { kind: "redirect"; pathname: string; status: 308 }
  | { kind: "not-found" };

function normaliseHost(host: string | null | undefined): string {
  return (host ?? "").toLowerCase().split(":")[0].replace(/\.$/, "");
}

/** Finds the city for a request host. Returns undefined for unknown hosts. */
export function cityForHost(cities: readonly CityConfig[], host: string | null | undefined): CityConfig | undefined {
  const h = normaliseHost(host);
  return cities.find((c) => c.domain === h || c.aliases.includes(h));
}

/**
 * Maps a public URL to the internal route `/{city}/{locale}/...`.
 *
 * - The default locale has no prefix: `/c/cafes` → `/almaty/en/c/cafes`.
 * - Other enabled locales are prefixed: `/ru/c/cafes` → `/almaty/ru/c/cafes`.
 * - A prefixed default locale redirects to the unprefixed URL (one canonical URL).
 * - Unknown hosts use `defaultCity`, except in production, where they 404.
 *   Outside production, `?city=<slug>` picks a city for testing previews.
 */
export function decideRoute(
  cities: readonly CityConfig[],
  env: RoutingEnv,
  host: string | null | undefined,
  pathname: string,
  searchParams?: URLSearchParams,
): RouteDecision {
  let city = cityForHost(cities, host);
  if (!city) {
    if (env.isProduction) return { kind: "not-found" };
    const override = searchParams?.get("city");
    city = cities.find((c) => c.slug === override) ?? cities.find((c) => c.slug === env.defaultCity);
    if (!city) return { kind: "not-found" };
  }

  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0] as Locale | undefined;

  if (first && city.locales.includes(first)) {
    const rest = segments.slice(1).join("/");
    if (first === city.defaultLocale) {
      return { kind: "redirect", pathname: "/" + rest, status: 308 };
    }
    return { kind: "rewrite", city, locale: first, pathname: internalPath(city.slug, first, rest) };
  }

  return { kind: "rewrite", city, locale: city.defaultLocale, pathname: internalPath(city.slug, city.defaultLocale, segments.join("/")) };
}

function internalPath(city: string, locale: string, rest: string): string {
  return `/${city}/${locale}${rest ? "/" + rest : ""}`;
}

/** Public path for a locale, the inverse of the rewrite. Used by links and hreflang. */
export function publicPath(city: Pick<CityConfig, "defaultLocale">, locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : "/" + path;
  if (locale === city.defaultLocale) return clean;
  return `/${locale}${clean === "/" ? "" : clean}`;
}
