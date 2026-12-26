import "server-only";
import { cacheLife } from "next/cache";

/**
 * Official tenge exchange rates from the National Bank of Kazakhstan's public
 * rates feed (no key). The bank sets them once a day; we keep them an hour.
 */
const FEED = "https://nationalbank.kz/rss/rates_all.xml";

/** The currencies visitors can pick, in this order. A currency missing from the feed is left out. */
export const CURRENCIES = ["USD", "EUR", "GBP", "RUB", "CNY", "KRW", "JPY", "INR", "TRY", "AED", "SGD"];

export interface TengeRates {
  /** Tenge for 1 unit of each currency. */
  rates: Record<string, number>;
  /** The day the bank set the rates, YYYY-MM-DD. */
  date: string | null;
}

/** Reads <item><title>USD</title><pubDate>19.12.2026</pubDate><description>512.34</description><quant>1</quant></item>. */
export function parseNbkRates(xml: string): TengeRates | null {
  const rates: Record<string, number> = {};
  let date: string | null = null;
  for (const item of xml.split(/<item>/i).slice(1)) {
    const code = item.match(/<title>\s*([A-Z]{3})\s*<\/title>/)?.[1];
    if (!code || !CURRENCIES.includes(code)) continue;
    const value = Number(item.match(/<description>\s*([\d.,]+)\s*<\/description>/i)?.[1]?.replace(",", "."));
    const quant = Number(item.match(/<quant>\s*(\d+)\s*<\/quant>/i)?.[1] ?? 1) || 1;
    if (!Number.isFinite(value) || value <= 0) continue;
    rates[code] = value / quant;
    const d = item.match(/<pubDate>\s*(\d{2})\.(\d{2})\.(\d{4})\s*<\/pubDate>/i);
    date ??= d ? `${d[3]}-${d[2]}-${d[1]}` : null;
  }
  return rates.USD ? { rates, date } : null;
}

async function fetchRates(): Promise<TengeRates> {
  const res = await fetch(FEED, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`NBK ${res.status}`);
  const r = parseNbkRates(await res.text());
  if (!r) throw new Error("NBK: rates not found");
  return r;
}

/** Cached for an hour. null when the National Bank can't be reached; that answer is kept only a minute. */
export async function tengeRates(): Promise<TengeRates | null> {
  "use cache";
  try {
    const r = await fetchRates();
    cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
    return r;
  } catch {
    cacheLife({ stale: 30, revalidate: 60, expire: 120 });
    return null;
  }
}
