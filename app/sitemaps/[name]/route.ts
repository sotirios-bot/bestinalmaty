import { requestCity } from "@/lib/city/request";
import { SITEMAPS, sitemapXml, type SitemapName } from "@/lib/seo/sitemaps";
import { originFor, textResponse } from "@/lib/seo/site";

export async function GET(_req: Request, ctx: RouteContext<"/sitemaps/[name]">) {
  const { name } = await ctx.params;
  const key = name.replace(/\.xml$/, "") as SitemapName;
  if (!SITEMAPS.includes(key)) return new Response("Not found", { status: 404 });
  const city = await requestCity();
  return textResponse(await sitemapXml(city, await originFor(city), key), "application/xml; charset=utf-8");
}
