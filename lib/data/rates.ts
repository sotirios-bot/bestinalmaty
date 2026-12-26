import "server-only";
import { cacheLife } from "next/cache";

/**
 * Official tenge exchange rates from the National Bank of Kazakhstan's public
 * rates feed (no key). Cached for an hour; the NBK sets the rate once a day.
 */
const FEED = "https://nationalbank.kz/rss/rates_all.xml";

export interface Rates {
  /** Tenge for 1 unit of each currency. */
  USD: number;
  EUR: number;
  /** Rouble and yuan, when the feed has them (for Russian and Chinese visitors). */
  RUB?: number;
  CNY?: number;
  /** Date the NBK set the rates, as published (e.g. "19.12.2026"). */
  date: string;
}

/** Reads <item><title>USD</title><pubDate>…</pubDate><description>470.12</description><quant>1</quant></item>. */
export function parseNbkRates(xml: string): Rates | null {
  const get = (code: string) => {
    const item = xml.split(/<item>/i).find((x) => new RegExp(`<title>\\s*${code}\\s*</title>`, "i").test(x));
    if (!item) return null;
    const value = Number(item.match(/<description>\s*([\d.,]+)\s*<\/description>/i)?.[1]?.replace(",", "."));
    const quant = Number(item.match(/<quant>\s*(\d+)\s*<\/quant>/i)?.[1] ?? 1) || 1;
    const date = item.match(/<pubDate>\s*([^<]+?)\s*<\/pubDate>/i)?.[1] ?? "";
    return Number.isFinite(value) && value > 0 ? { rate: value / quant, date } : null;
  };
  const usd = get("USD");
  const eur = get("EUR");
  if (!usd || !eur) return null;
  const out: Rates = { USD: usd.rate, EUR: eur.rate, date: usd.date };
  const rub = get("RUB");
  const cny = get("CNY");
  if (rub) out.RUB = rub.rate;
  if (cny) out.CNY = cny.rate;
  return out;
}

async function fetchRates(): Promise<Rates> {
  const res = await fetch(FEED, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`NBK ${res.status}`);
  const r = parseNbkRates(await res.text());
  if (!r) throw new Error("NBK: rates not found");
  return r;
}

/** Cached for an hour. null when the National Bank can't be reached; that answer is kept only a minute. */
export async function tengeRates(): Promise<Rates | null> {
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
