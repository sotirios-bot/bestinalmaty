import "server-only";
import { cacheLife } from "next/cache";

/**
 * Current weather from MET Norway's free Locationforecast API (no key; data
 * under CC BY 4.0, credited on the card). Their terms ask for an identifying
 * User-Agent and for responses to be cached, hence the 30-minute cache.
 */
const UA = "bestinalmaty.com https://bestinalmaty.com";

export interface WeatherNow {
  tempC: number;
  /** MET symbol without _day/_night, e.g. "partlycloudy". */
  symbol: string;
}

export interface ForecastDay {
  /** YYYY-MM-DD in Almaty time. */
  date: string;
  minC: number;
  maxC: number;
  symbol: string;
}

export interface Weather {
  now: WeatherNow;
  /** The next three days. */
  days: ForecastDay[];
}

interface Step {
  time: string;
  data: {
    instant: { details: { air_temperature: number } };
    next_1_hours?: { summary: { symbol_code: string } };
    next_6_hours?: { summary: { symbol_code: string } };
  };
}

const clean = (s?: string) => (s ?? "").replace(/_(day|night|polartwilight)$/, "");

async function fetchWeather(lat: number, lng: number, timeZone: string): Promise<Weather> {
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(3)}&lon=${lng.toFixed(3)}`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`MET ${res.status}`);
  const steps = ((await res.json()) as { properties: { timeseries: Step[] } }).properties.timeseries;
  const first = steps[0]?.data;
  if (!first) throw new Error("MET: no data");
  const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const hourOf = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" });
  const today = dayOf.format(new Date(steps[0].time));
  const byDay = new Map<string, { temps: number[]; symbol: string; noonGap: number }>();
  for (const s of steps) {
    const t = new Date(s.time);
    const d = dayOf.format(t);
    if (d === today) continue;
    const e = byDay.get(d) ?? { temps: [], symbol: "", noonGap: 99 };
    e.temps.push(s.data.instant.details.air_temperature);
    // The day's sky: the 6-hour summary starting closest to noon.
    const gap = Math.abs(Number(hourOf.format(t)) - 12);
    const sym = clean(s.data.next_6_hours?.summary.symbol_code);
    if (sym && gap < e.noonGap) {
      e.symbol = sym;
      e.noonGap = gap;
    }
    byDay.set(d, e);
  }
  const days = [...byDay.entries()].slice(0, 3).map(([date, e]) => ({ date, minC: Math.round(Math.min(...e.temps)), maxC: Math.round(Math.max(...e.temps)), symbol: e.symbol }));
  return {
    now: { tempC: Math.round(first.instant.details.air_temperature), symbol: clean(first.next_1_hours?.summary.symbol_code ?? first.next_6_hours?.summary.symbol_code) },
    days,
  };
}

/**
 * Cached for 30 minutes. null when the weather service can't be reached; that
 * answer is kept only a minute, so the page doesn't keep a gap for long.
 */
export async function weather(lat: number, lng: number, timeZone: string): Promise<Weather | null> {
  "use cache";
  try {
    const w = await fetchWeather(lat, lng, timeZone);
    cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
    return w;
  } catch {
    cacheLife({ stale: 30, revalidate: 60, expire: 120 });
    return null;
  }
}

const KINDS: [RegExp, WeatherKind][] = [
  [/thunder/, "thunder"],
  [/sleet/, "sleet"],
  [/snow/, "snow"],
  [/rain/, "rain"],
  [/fog/, "fog"],
  [/^clearsky/, "clear"],
  [/^fair/, "fair"],
  [/^partlycloudy/, "partlycloudy"],
  [/^cloudy/, "cloudy"],
];

export type WeatherKind = "thunder" | "sleet" | "snow" | "rain" | "fog" | "clear" | "fair" | "partlycloudy" | "cloudy";

/** "partlysunny_day" style symbol → message key under about.sky. */
export function weatherKind(symbol: string): WeatherKind | null {
  return KINDS.find(([re]) => re.test(symbol))?.[1] ?? null;
}
