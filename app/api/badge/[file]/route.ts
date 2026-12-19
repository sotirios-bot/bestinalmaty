import { sql } from "drizzle-orm";
import { requestCity } from "@/lib/city/request";
import { one } from "@/lib/data/sql";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Embeddable badge: /api/badge/<slug>.svg. Shows "Verified" while the plan is
 * active and a plain, neutral badge otherwise, so expired badges switch off
 * on their own.
 */
export async function GET(_req: Request, ctx: RouteContext<"/api/badge/[file]">) {
  const { file } = await ctx.params;
  const slug = file.replace(/\.svg$/, "");
  const city = await requestCity();
  const row = await one<{ name: string; verified: boolean }>(sql`
    SELECT l.name, (l.tier = 'paid' AND l.claimed AND l.paid_until > now()) AS verified
    FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${city.slug}
    WHERE l.slug = ${slug} AND l.status IN ('seeded','live')`);
  const verified = !!row?.verified;
  const top = verified ? "VERIFIED ON" : "LISTED ON";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="56" viewBox="0 0 200 56" role="img" aria-label="${esc(`${verified ? "Verified" : "Listed"} on ${city.brandName}`)}">
<rect x="1" y="1" width="198" height="54" rx="14" fill="${verified ? "#FEC50C" : "#FFFFFF"}" stroke="#0B1F33" stroke-width="2"/>
<g transform="translate(14 12)"><path d="M12 0C5.4 0 0 5.2 0 11.6 0 20 12 32 12 32s12-12 12-20.4C24 5.2 18.6 0 12 0z" fill="#0B1F33"/>${verified ? '<path d="M6.5 11.5l3.8 3.8 7.2-7.4" fill="none" stroke="#FEC50C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="12" cy="11.5" r="4" fill="#FEC50C"/>'}</g>
<text x="50" y="24" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" fill="#0B1F33" letter-spacing="1">${top}</text>
<text x="50" y="41" font-family="Inter,Arial,sans-serif" font-size="15" font-weight="800" fill="#0B1F33">${esc(city.brandName)}</text>
</svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600", "X-Content-Type-Options": "nosniff" },
  });
}
