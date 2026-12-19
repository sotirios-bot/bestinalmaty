import { ALMATY_CATEGORIES } from "./almaty/categories";
import type { CategoryCopy } from "./types";

const BY_CITY: Record<string, Record<string, CategoryCopy>> = { almaty: ALMATY_CATEGORIES };

/** Editorial copy for a city's category page, if written. */
export function categoryCopy(citySlug: string, category: string): CategoryCopy | null {
  return BY_CITY[citySlug]?.[category] ?? null;
}

export type { CategoryCopy };
