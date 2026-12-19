import "server-only";
import { headers } from "next/headers";
import { CITY, type CityConfig } from "@/config/cities";

/** The site's city, for Server Actions and Route Handlers. */
export async function requestCity(): Promise<CityConfig> {
  return CITY;
}

/** Absolute site URL for links in emails: the real domain in production, else the host in use. */
export async function siteUrl(city: CityConfig, path = "/"): Promise<string> {
  if (process.env.VERCEL_ENV === "production") return `https://${city.domain}${path}`;
  const host = (await headers()).get("host");
  return `http://${host ?? "localhost:3000"}${path}`;
}
