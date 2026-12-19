import { requestCity } from "@/lib/city/request";
import { sitemapXml } from "@/lib/seo/sitemaps";
import { originFor, textResponse } from "@/lib/seo/site";

export async function GET() {
  const city = await requestCity();
  return textResponse(await sitemapXml(city, await originFor(city)), "application/xml; charset=utf-8");
}
