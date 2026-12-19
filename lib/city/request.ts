import "server-only";
import { headers } from "next/headers";
import { CITIES, type CityConfig } from "@/config/cities";
import { cityForHost } from "./routing";

/**
 * City for Server Actions and Route Handlers (which can't read root params).
 * Uses the Host header exactly like proxy.ts; unknown hosts fall back to
 * DEFAULT_CITY outside production.
 */
export async function requestCity(): Promise<CityConfig> {
  const host = (await headers()).get("host");
  const city = cityForHost(CITIES, host);
  if (city) return city;
  if (process.env.VERCEL_ENV === "production") throw new Error(`Unknown host ${host}`);
  const fallback = CITIES.find((c) => c.slug === (process.env.DEFAULT_CITY ?? "almaty"));
  if (!fallback) throw new Error("DEFAULT_CITY is not a configured city");
  return fallback;
}

/** Absolute site URL for links in emails. */
export async function siteUrl(city: CityConfig, path = "/"): Promise<string> {
  const host = (await headers()).get("host");
  const base = cityForHost(CITIES, host) || process.env.VERCEL_ENV === "production" ? `https://${city.domain}` : `http://${host ?? "localhost:3000"}`;
  return base + path;
}
