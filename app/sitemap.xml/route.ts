import { CITY } from "@/config/cities";
import { sitemapXml } from "@/lib/seo/sitemaps";
import { originFor, textResponse } from "@/lib/seo/site";

export async function GET() {
  return textResponse(sitemapXml(CITY, await originFor(CITY)), "application/xml; charset=utf-8");
}
