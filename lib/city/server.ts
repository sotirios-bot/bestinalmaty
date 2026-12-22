import { locale as localeParam } from "next/root-params";
import { CITY, type CityConfig, type Locale } from "@/config/cities";
import { cityNameFor } from "@/lib/i18n/locales";
import { createTranslator, type Translator } from "@/lib/i18n/messages";

/** The site's city config. */
export async function getCity(): Promise<CityConfig> {
  return CITY;
}

/** The current language (from the root `[locale]` segment). */
export async function getLocale(): Promise<Locale> {
  const value = (await localeParam()) as Locale;
  return CITY.locales.includes(value) ? value : CITY.defaultLocale;
}

/**
 * Translator for the current language. `{city}` (in that language, e.g. "Алматы")
 * and `{brandName}` are filled in automatically, so copy never hard-codes a city name.
 */
export async function getT(): Promise<Translator> {
  const locale = await getLocale();
  return createTranslator(locale, { city: cityNameFor(CITY, locale), brandName: CITY.brandName });
}

/** The city's name in the current language. */
export async function getCityName(): Promise<string> {
  return cityNameFor(CITY, await getLocale());
}
