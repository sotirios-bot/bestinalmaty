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

async function fetchWeather(lat: number, lng: number): Promise<WeatherNow> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(3)}&lon=${lng.toFixed(3)}`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`MET ${res.status}`);
  const body = (await res.json()) as {
    properties: { timeseries: { data: { instant: { details: { air_temperature: number } }; next_1_hours?: { summary: { symbol_code: string } } } }[] };
  };
  const now = body.properties.timeseries[0]?.data;
  if (!now) throw new Error("MET: no data");
  return { tempC: Math.round(now.instant.details.air_temperature), symbol: (now.next_1_hours?.summary.symbol_code ?? "").replace(/_(day|night|polartwilight)$/, "") };
}

/** null when the weather service can't be reached: the card then hides the tile. */
export async function weatherNow(lat: number, lng: number): Promise<WeatherNow | null> {
  return fetchWeather(lat, lng).catch(() => null);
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
