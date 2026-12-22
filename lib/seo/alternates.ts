import type { Metadata } from "next";
import { publicPath } from "@/lib/city/routing";
import { getCity, getLocale } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";

/**
 * Canonical URL plus hreflang links for a page that exists in every language:
 * each version lists itself and all the others, and x-default points to English.
 * Pages only in English (the legal drafts) pass `englishOnly`: every language
 * version then points its canonical at the English page.
 */
export async function pageAlternates(path: string, opts: { englishOnly?: boolean } = {}): Promise<NonNullable<Metadata["alternates"]>> {
  const [city, locale] = await Promise.all([getCity(), getLocale()]);
  const english = publicPath(city, city.defaultLocale, path);
  if (opts.englishOnly) return { canonical: english };
  const languages: Record<string, string> = {};
  for (const l of city.locales) languages[LANGUAGE_TAG[l]] = publicPath(city, l, path);
  languages["x-default"] = english;
  return { canonical: publicPath(city, locale, path), languages };
}
