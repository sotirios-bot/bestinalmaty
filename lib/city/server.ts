import { city as cityParam, locale as localeParam } from "next/root-params";
import { notFound } from "next/navigation";
import { getCityBySlug, type CityConfig, type Locale } from "@/config/cities";
import { createTranslator, type Translator } from "@/lib/i18n/messages";

/** The city of the current request (from the root `[city]` segment). */
export async function getCity(): Promise<CityConfig> {
  return getCityBySlug(await cityParam()) ?? notFound();
}

export async function getLocale(): Promise<Locale> {
  const city = await getCity();
  const value = (await localeParam()) as Locale;
  return city.locales.includes(value) ? value : city.defaultLocale;
}

/**
 * Translator for the current city and locale. `{city}` and `{brandName}` are
 * filled in automatically, so copy never hard-codes a city name.
 */
export async function getT(): Promise<Translator> {
  const [city, locale] = await Promise.all([getCity(), getLocale()]);
  return createTranslator(locale, { city: city.name, brandName: city.brandName });
}
