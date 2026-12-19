import { ALMATY_CATEGORIES } from "./almaty/categories";
import { ALMATY_NEIGHBOURHOODS } from "./almaty/neighbourhoods";
import type { CategoryCopy, NeighbourhoodSeed } from "./types";

const BY_CITY: Record<string, Record<string, CategoryCopy>> = { almaty: ALMATY_CATEGORIES };

/** Editorial copy for a city's category page, if written. */
export function categoryCopy(citySlug: string, category: string): CategoryCopy | null {
  return BY_CITY[citySlug]?.[category] ?? null;
}

/** The curated neighbourhood list for a city. */
export function neighbourhoodList(citySlug: string): NeighbourhoodSeed[] {
  return citySlug === "almaty" ? ALMATY_NEIGHBOURHOODS : [];
}

export type { CategoryCopy, NeighbourhoodSeed };

/** Curated area copy (tagline, best for, popular) by slug. */
export function neighbourhoodCopy(citySlug: string, slug: string): NeighbourhoodSeed | null {
  return neighbourhoodList(citySlug).find((n) => n.slug === slug) ?? null;
}

export { CITY_FACTS } from "./almaty/about";
export { USEFUL_INFO } from "./almaty/useful";
export type { CityFacts, UsefulInfo } from "./types";
