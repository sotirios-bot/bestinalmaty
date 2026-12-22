import type { Locale } from "@/config/cities/schema";
import { CITY_FACTS } from "./almaty/about";
import { ALMATY_CATEGORIES } from "./almaty/categories";
import { GUIDES_EN } from "./almaty/guides-text";
import { ALMATY_NEIGHBOURHOODS } from "./almaty/neighbourhoods";
import { CONTENT as RU } from "./almaty/ru";
import { GUIDES as GUIDES_RU } from "./almaty/ru/guides";
import { USEFUL_INFO } from "./almaty/useful";
import { CONTENT as ZH } from "./almaty/zh";
import { GUIDES as GUIDES_ZH } from "./almaty/zh/guides";
import type { CategoryCopy, CityFacts, ContentTranslation, GuidesText, NeighbourhoodSeed, UsefulInfo } from "./types";

/** Almaty's editorial content in languages other than English. English is the source. */
const TRANSLATIONS: Partial<Record<Locale, ContentTranslation>> = { ru: RU, zh: ZH };
const tr = (citySlug: string, locale?: Locale) => (citySlug === "almaty" && locale ? TRANSLATIONS[locale] : undefined);

/** Editorial copy for a city's category page, if written. */
export function categoryCopy(citySlug: string, category: string, locale?: Locale): CategoryCopy | null {
  if (citySlug !== "almaty") return null;
  return tr(citySlug, locale)?.categories[category] ?? ALMATY_CATEGORIES[category] ?? null;
}

/** The curated neighbourhood list for a city, with text in the given language (English by default). */
export function neighbourhoodList(citySlug: string, locale?: Locale): NeighbourhoodSeed[] {
  if (citySlug !== "almaty") return [];
  const t = tr(citySlug, locale)?.neighbourhoods;
  return t ? ALMATY_NEIGHBOURHOODS.map((n) => ({ ...n, ...t[n.slug] })) : ALMATY_NEIGHBOURHOODS;
}

/** Curated area copy (tagline, best for, popular) by slug. */
export function neighbourhoodCopy(citySlug: string, slug: string, locale?: Locale): NeighbourhoodSeed | null {
  return neighbourhoodList(citySlug, locale).find((n) => n.slug === slug) ?? null;
}

/** Name and note of each curated area in every language that has them (for the database). */
export function neighbourhoodTexts(citySlug: string, slug: string): Partial<Record<Locale, { name: string; note: string }>> {
  const en = ALMATY_NEIGHBOURHOODS.find((n) => n.slug === slug);
  if (citySlug !== "almaty" || !en) return {};
  const out: Partial<Record<Locale, { name: string; note: string }>> = { en: { name: en.name, note: en.note } };
  for (const [l, c] of Object.entries(TRANSLATIONS) as [Locale, ContentTranslation][]) {
    const t = c.neighbourhoods[slug];
    if (t) out[l] = { name: t.name, note: t.note };
  }
  return out;
}

/** The homepage "Useful information" in a language. */
export function usefulInfo(locale?: Locale): UsefulInfo {
  return tr("almaty", locale)?.useful ?? USEFUL_INFO;
}

/** The homepage "About Almaty" facts in a language. */
export function cityFacts(locale?: Locale): CityFacts {
  return tr("almaty", locale)?.facts ?? CITY_FACTS;
}

/** All guide-page text (things to do, day trips, first time, where to stay, getting around) in a language. */
export function guidesText(locale?: Locale): GuidesText {
  return (locale === "ru" ? GUIDES_RU : locale === "zh" ? GUIDES_ZH : null) ?? GUIDES_EN;
}

export { CLIMATE, DOCS, GUIDES_CHECKED, SPOTS, STAY_AREAS, spotById } from "./almaty/guides";
export type { CategoryCopy, CityFacts, GuidesText, NeighbourhoodSeed, SpotData, SpotText, UsefulInfo } from "./types";
export { CITY_FACTS, USEFUL_INFO };
