import "server-only";
import type { CityConfig } from "@/config/cities";
import { sql } from "drizzle-orm";
import type { AiProfile } from "@/db/schema/public";
import { createTranslator } from "@/lib/i18n/messages";
import { rows } from "@/lib/data/sql";
import { categoriesFor } from "@/lib/data/city";
import { listingsByCategory } from "@/lib/data/listings";
import { allNeighbourhoods } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";

/**
 * llms.txt (https://llmstxt.org): a plain summary for language models.
 * Facts only: names, addresses, vote counts as recorded. Nothing invented.
 */
export async function llmsTxt(city: CityConfig, origin: string, full: boolean): Promise<string> {
  const t = createTranslator(city.defaultLocale, { city: city.name, brandName: city.brandName });
  const [cats, nbs] = await Promise.all([categoriesFor(city), allNeighbourhoods(city.slug, city.defaultLocale)]);
  const out: string[] = [
    `# ${city.brandName}`,
    "",
    `> ${t("meta.description")}`,
    "",
    `${city.brandName} is a guide to hospitality, travel and tourism places in ${city.name}, Kazakhstan. Rankings come only from up/down votes by verified newsletter subscribers, scored with the Wilson lower bound (shown 0–100). There are no written reviews. Listings marked "Verified" are businesses on the paid plan whose owner was verified; this does not affect ranking.`,
    "",
    "## Key pages",
    `- [Interactive 3D map](${origin}/map): every listed place and neighbourhood`,
    `- [Leaderboards](${origin}/leaderboards): all-time and this month's trending places and neighbourhoods`,
    `- [Neighbourhoods](${origin}/n): every microdistrict with its places`,
    `- [Videos](${origin}/videos): long-form videos from the Best in Kazakhstan YouTube channel`,
    `- [For businesses](${origin}/for-business): claim or add a listing`,
    "",
    "## Categories",
    ...cats.map((c) => `- [${t(`categories.${c.key}` as never)}](${origin}/c/${c.key}): ${c.count} places`),
    "",
  ];
  if (nbs.length) {
    out.push("## Neighbourhoods", ...nbs.slice(0, full ? 1000 : 40).map((n) => `- [${n.name}](${origin}/n/${n.slug})${n.districtName ? ` (${n.districtName})` : ""}: ${n.listingCount} places`), "");
  }
  if (full) {
    for (const c of cats) {
      const top = await listingsByCategory(city.slug, city.defaultLocale, c.key, { limit: 50 });
      if (!top.length) continue;
      out.push(`## ${t(`categories.${c.key}` as never)}`);
      for (const l of top) {
        const votes = l.up + l.down;
        const score = l.score != null && votes > 0 ? `score ${Math.round(l.score)}/100 from ${votes} votes` : "no votes yet";
        out.push(`- [${l.name}](${origin}/p/${l.slug}): ${l.address}${l.neighbourhoodName ? `, ${l.neighbourhoodName}` : ""}; ${score}${l.verified ? "; verified business" : ""}`);
      }
      out.push("");
    }
    // AI-discovery profiles written by verified (paid) businesses about themselves.
    const profiles = await rows<{ slug: string; name: string; ai: AiProfile }>(sql`
      SELECT l.slug, l.name, p.ai_profile AS ai FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${city.slug}
      JOIN listing_profiles p ON p.listing_id = l.id
      WHERE l.status IN ('seeded','live') AND l.tier = 'paid' AND l.paid_until > now() AND p.ai_profile <> '{}'::jsonb ORDER BY l.name`);
    if (profiles.length) {
      out.push("## Business profiles (written by the verified owner)");
      for (const p of profiles) {
        const a = p.ai;
        out.push(`### [${p.name}](${origin}/p/${p.slug})`);
        if (a.oneLiner) out.push(a.oneLiner);
        if (a.whoFor) out.push(`- Who it's for: ${a.whoFor}`);
        if (a.different) out.push(`- What's different: ${a.different}`);
        if (a.signatureItems?.length) out.push(`- Signature items: ${a.signatureItems.join(", ")}`);
        if (a.priceExamples?.length) out.push(`- Prices (owner-supplied, KZT): ${a.priceExamples.map((x) => `${x.item} ${x.priceKZT.toLocaleString("en")} ₸`).join("; ")}`);
        if (a.languages?.length) out.push(`- Languages: ${a.languages.join(", ")}`);
        if (a.paymentMethods?.length) out.push(`- Payment: ${a.paymentMethods.join(", ")}`);
        out.push("");
      }
    }
    const vids = await latestVideos(city.slug, { limit: 30 });
    if (vids.length) {
      out.push("## Latest videos", ...vids.map((v) => `- [${v.title}](${origin}/videos/${v.slug})${v.places.length ? `: features ${v.places.map((p) => p.name).join(", ")}` : ""}`), "");
    }
  } else {
    out.push("## Optional", `- [Full listing data](${origin}/llms-full.txt): every place per category with vote scores`, "");
  }
  out.push("## Publisher", `${city.legalEntity.name}, ${city.legalEntity.address}.`, "");
  return out.join("\n");
}
