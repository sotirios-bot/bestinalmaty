import "server-only";
import { headers } from "next/headers";
import type { CityConfig } from "@/config/cities";
import { cityForHost, publicPath } from "@/lib/city/routing";
import { CITIES } from "@/config/cities";

/** Absolute origin for the request's city: the real domain in production or on the city host, else the request host. */
export async function originFor(city: CityConfig): Promise<string> {
  const host = (await headers()).get("host");
  if (process.env.VERCEL_ENV === "production" || cityForHost(CITIES, host)) return `https://${city.domain}`;
  return `http://${host ?? "localhost:3000"}`;
}

/** Absolute URLs for every enabled locale of a path. */
export function localeUrls(origin: string, city: CityConfig, path: string) {
  return city.locales.map((l) => ({ locale: l, url: origin + publicPath(city, l, path) }));
}

export const isIndexable = () => process.env.VERCEL_ENV === "production";

export const xmlEscape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function textResponse(body: string, type = "text/plain; charset=utf-8", maxAge = 3600) {
  return new Response(body, { headers: { "Content-Type": type, "Cache-Control": `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=86400` } });
}

/** Origin without a request (crons, scripts): the city domain in production, else SITE_URL or localhost. */
export function staticOrigin(city: CityConfig): string {
  if (process.env.VERCEL_ENV === "production") return `https://${city.domain}`;
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
