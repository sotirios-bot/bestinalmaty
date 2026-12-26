import { CITY } from "@/config/cities";
import { isIndexable, originFor, textResponse } from "@/lib/seo/site";

/** Search and AI crawlers are welcome everywhere but the API. Previews block everything. */
const DISALLOW = ["/api/"];

export async function GET() {
  const city = CITY;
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
