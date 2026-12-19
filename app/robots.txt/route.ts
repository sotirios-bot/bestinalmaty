import { requestCity } from "@/lib/city/request";
import { isIndexable, originFor, textResponse } from "@/lib/seo/site";

/** Search and AI crawlers are welcome on public pages; private areas are off-limits. Previews block everything. */
const DISALLOW = ["/admin", "/dashboard", "/list", "/claim", "/signin", "/api/"];

export async function GET() {
  const city = await requestCity();
  const origin = await originFor(city);
  if (!isIndexable()) return textResponse("User-agent: *\nDisallow: /\n");
  const rules = DISALLOW.flatMap((p) => [p, ...city.locales.filter((l) => l !== city.defaultLocale).map((l) => `/${l}${p}`)]).map((p) => `Disallow: ${p}`).join("\n");
  const body = [
    `User-agent: *\nAllow: /\n${rules}\n`,
    `Sitemap: ${origin}/sitemap.xml`,
    `# Summary for language models: ${origin}/llms.txt`,
    "",
  ].join("\n");
  return textResponse(body);
}
