import type { CityConfig } from "./schema";
import almaty from "./almaty";
// new-city:import (do not remove: `pnpm new-city` inserts imports above this line)

/** Every city this deployment can serve. */
export const CITIES: readonly CityConfig[] = [
  almaty,
  // new-city:entry (do not remove: `pnpm new-city` inserts entries above this line)
];

export type { CityConfig, Locale } from "./schema";

const bySlug = new Map(CITIES.map((c) => [c.slug, c]));

export function getCityBySlug(slug: string): CityConfig | undefined {
  return bySlug.get(slug);
}

export function requireCity(slug: string): CityConfig {
  const city = bySlug.get(slug);
  if (!city) throw new Error(`Unknown city "${slug}"`);
  return city;
}
