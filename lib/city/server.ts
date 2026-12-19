import { locale as localeParam } from "next/root-params";
import { CITY, type CityConfig, type Locale } from "@/config/cities";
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
 * Translator for the current language. `{city}` and `{brandName}` are filled
 * in automatically, so copy never hard-codes a city name.
 */
export async function getT(): Promise<Translator> {
  return createTranslator(await getLocale(), { city: CITY.name, brandName: CITY.brandName });
}
