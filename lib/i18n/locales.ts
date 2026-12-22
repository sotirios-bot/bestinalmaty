import type { CityConfig, Locale } from "@/config/cities/schema";

/** Language tag for `<html lang>` and hreflang. Chinese is Simplified Chinese (zh-Hans). */
export const LANGUAGE_TAG: Record<Locale, string> = { en: "en", ru: "ru", zh: "zh-Hans", kk: "kk" };

/** Each language's name in that language, for the language menu. */
export const LANGUAGE_NAME: Record<Locale, string> = { en: "English", ru: "Русский", zh: "中文", kk: "Қазақша" };

/** Short label for the header button. */
export const LANGUAGE_SHORT: Record<Locale, string> = { en: "EN", ru: "RU", zh: "中文", kk: "KZ" };

/** The city's name in a language (e.g. "Алматы"), else its English name. */
/** A label followed by its colon: "Sources: " in English and Russian, "来源：" in Chinese. */
export function withColon(label: string, locale: Locale): string {
  return locale === "zh" ? `${label}：` : `${label}: `;
}

export function cityNameFor(city: Pick<CityConfig, "name" | "localNames">, locale: Locale): string {
  return city.localNames?.[locale] ?? city.name;
}
