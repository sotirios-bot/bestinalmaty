import type { Locale } from "@/config/cities/schema";
import { CITY_FACTS } from "./almaty/about";
import { GUIDES_EN } from "./almaty/guides-text";
import { ALMATY_NEIGHBOURHOODS } from "./almaty/neighbourhoods";
import { CONTENT as RU } from "./almaty/ru";
import { GUIDES as GUIDES_RU } from "./almaty/ru/guides";
import { USEFUL_INFO } from "./almaty/useful";
import { CONTENT as ZH } from "./almaty/zh";
import { GUIDES as GUIDES_ZH } from "./almaty/zh/guides";
import type { CityFacts, ContentTranslation, GuidesText, NeighbourhoodSeed, UsefulInfo } from "./types";

/** Almaty's editorial content in languages other than English. English is the source. */
const TRANSLATIONS: Partial<Record<Locale, ContentTranslation>> = { ru: RU, zh: ZH };
const tr = (citySlug: string, locale?: Locale) => (citySlug === "almaty" && locale ? TRANSLATIONS[locale] : undefined);

/** The curated neighbourhood list for a city, with text in the given language (English by default). */
export function neighbourhoodList(citySlug: string, locale?: Locale): NeighbourhoodSeed[] {
  if (citySlug !== "almaty") return [];
  const t = tr(citySlug, locale)?.neighbourhoods;
  return t ? ALMATY_NEIGHBOURHOODS.map((n) => ({ ...n, ...t[n.slug] })) : ALMATY_NEIGHBOURHOODS;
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

export { CLIMATE, DOCS, GUIDES_CHECKED, OTHER_AREAS, SPOTS, STAY_AREAS, spotById } from "./almaty/guides";
export { PHOTOS } from "./almaty/photos";
export type { CityFacts, GuidesText, NeighbourhoodSeed, Photo, SpotData, SpotText, UsefulInfo } from "./types";
export { CITY_FACTS, USEFUL_INFO };
