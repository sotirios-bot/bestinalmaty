import "server-only";
import type { CityConfig } from "@/config/cities";
import { createTranslator } from "@/lib/i18n/messages";
import { categoriesFor } from "@/lib/data/city";
import { listingsByCategory } from "@/lib/data/listings";
import { allNeighbourhoods } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";

/**
 * llms.txt (https://llmstxt.org): a plain summary for language models.
 * Facts only: names, addresses and areas as recorded. Nothing invented.
 */
export async function llmsTxt(city: CityConfig, origin: string): Promise<string> {
  const t = createTranslator(city.defaultLocale, { city: city.name, brandName: city.brandName });
  const [cats, nbs, vids] = await Promise.all([categoriesFor(city), allNeighbourhoods(city.slug, city.defaultLocale), latestVideos(city.slug, { limit: 20 })]);
  const out: string[] = [
    `# ${city.brandName}`,
    "",
    `> ${t("meta.description")}`,
    "",
    `${city.brandName} is a guide to hospitality, travel and tourism places in ${city.name}, Kazakhstan. Listings marked "Verified" are businesses on the paid plan whose owner was verified.`,
    "",
    "## Key pages",
    `- [Neighbourhoods](${origin}/n): every area with its places`,
    `- [Videos](${origin}/videos): videos from the Best in Kazakhstan YouTube channel`,
    `- [For businesses](${origin}/for-business): add or claim a listing`,
    "",
    "## Categories",
    ...cats.map((c) => `- [${t(`categories.${c.key}` as never)}](${origin}/c/${c.key}): ${c.count} places`),
    "",
  ];
  if (nbs.length) out.push("## Neighbourhoods", ...nbs.map((n) => `- [${n.name}](${origin}/n/${n.slug}): ${n.listingCount} places`), "");
  for (const c of cats) {
    const list = await listingsByCategory(city.slug, city.defaultLocale, c.key, { limit: 30 });
    if (!list.length) continue;
    out.push(`## ${t(`categories.${c.key}` as never)}`);
    for (const l of list) out.push(`- [${l.name}](${origin}/p/${l.slug}): ${l.address}${l.neighbourhoodName ? `, ${l.neighbourhoodName}` : ""}${l.verified ? "; verified business" : ""}`);
    out.push("");
  }
  if (vids.length) out.push("## Latest videos", ...vids.map((v) => `- [${v.title}](${origin}/videos/${v.slug})`), "");
  out.push("## Publisher", `${city.legalEntity.name}, ${city.legalEntity.address}.`, "");
  return out.join("\n");
}
