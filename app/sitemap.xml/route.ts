import { requestCity } from "@/lib/city/request";
import { sitemapIndexXml } from "@/lib/seo/sitemaps";
import { originFor, textResponse } from "@/lib/seo/site";

export async function GET() {
  const city = await requestCity();
  return textResponse(sitemapIndexXml(await originFor(city)), "application/xml; charset=utf-8");
}
