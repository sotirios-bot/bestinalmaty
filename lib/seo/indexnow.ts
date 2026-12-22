import type { CityConfig } from "@/config/cities/schema";
import { publicPath } from "@/lib/city/routing";

/**
 * IndexNow: one request tells Bing, Yandex, Seznam, Naver and Yep that pages
 * changed, so they recrawl in minutes instead of days. (Google doesn't use it;
 * it reads the sitemap.) Free, no account. The key is proved by the file
 * https://<domain>/<key>.txt, served by app/api/indexnow-key.
 */
const ENDPOINT = "https://api.indexnow.org/indexnow";

/** INDEXNOW_KEY, if it is a valid key (8–128 letters, digits or dashes). */
export function indexNowKey(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim();
  return key && /^[a-zA-Z0-9-]{8,128}$/.test(key) ? key : null;
}

/** Absolute production URLs of a path in every language. */
export function productionUrls(city: CityConfig, path: string): string[] {
  return city.locales.map((l) => `https://${city.domain}${publicPath(city, l, path)}`);
}

export interface PingResult {
  ok: boolean;
  status?: number;
  submitted?: number;
  skipped?: string;
}

/**
 * Submits changed URLs (up to 10,000 per request). Runs in production only,
 * unless `force` (the pnpm indexnow script). Never throws.
 */
export async function pingIndexNow(city: CityConfig, urls: string[], opts: { force?: boolean } = {}): Promise<PingResult> {
  const key = indexNowKey();
  if (!key) return { ok: false, skipped: "INDEXNOW_KEY is not set" };
  if (!opts.force && process.env.VERCEL_ENV !== "production") return { ok: false, skipped: "not production" };
  const host = city.domain;
  const list = [...new Set(urls)].filter((u) => u.startsWith(`https://${host}/`)).slice(0, 10000);
  if (!list.length) return { ok: false, skipped: "no URLs on the production domain" };
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: list }),
    });
    return { ok: res.ok, status: res.status, submitted: list.length };
  } catch (err) {
    return { ok: false, skipped: err instanceof Error ? err.message : String(err) };
  }
}
