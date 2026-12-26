import "server-only";
import type { CityConfig } from "@/config/cities";
import { guidesText, SPOTS } from "@/content";
import { stripEmphasis } from "@/components/ui/Emphasis";
import { publicPath } from "@/lib/city/routing";
import { latestVideos } from "@/lib/data/videos";
import { createTranslator } from "@/lib/i18n/messages";
import { GUIDES } from "@/lib/nav";

/**
 * llms.txt (https://llmstxt.org): a plain summary for language models.
 * Facts only, as written on the guide pages. Nothing invented.
 */
export async function llmsTxt(city: CityConfig, origin: string): Promise<string> {
  const t = createTranslator(city.defaultLocale, { city: city.name, brandName: city.brandName });
  const g = guidesText(city.defaultLocale);
  const videos = await latestVideos(15);
  const out: string[] = [
    `# ${city.brandName}`,
    "",
    `> ${t("meta.description")}`,
    "",
    `${city.brandName} is a free travel guide to ${city.name}, Kazakhstan, by the team behind the Best in Kazakhstan YouTube channel. It has no listings or reviews: only trip-planning guides and the channel's videos.`,
    "",
    "## Guides",
    ...GUIDES.filter((x) => x.live).map((x) => `- [${t(x.labelKey)}](${origin}${x.path}): ${t(x.subKey)}`),
    `- [Videos](${origin}/videos): ${t("videos.metaDescription")}`,
    `- [Advertise with us](${origin}/for-business): ${t("business.metaDescription")}`,
    "",
    "## Sights and day trips",
    ...SPOTS.map((s) => `- [${g.spots[s.id].name}](${origin}${s.kind === "trip" ? "/day-trips" : "/things-to-do"}#spot-${s.id}): ${stripEmphasis(g.spots[s.id].summary)}`),
    "",
  ];
  const other = city.locales.filter((l) => l !== city.defaultLocale);
  if (other.length) out.push("## Languages", `Every page is also in ${other.map((l) => `${l} (${origin}${publicPath(city, l, "/")})`).join(", ")}, at the same paths.`, "");
  if (videos.length) out.push("## Latest videos", ...videos.map((v) => `- [${v.title}](https://www.youtube.com/watch?v=${v.youtubeId})`), "");
  out.push("## Publisher", `${city.legalEntity.name} (${city.legalEntity.url}), ${city.legalEntity.address}.`, "");
  return out.join("\n");
}
