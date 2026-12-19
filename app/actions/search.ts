"use server";

import { requestCity } from "@/lib/city/request";
import { search } from "@/lib/data/listings";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp } from "@/lib/security/request";

export interface Suggestion {
  slug: string;
  name: string;
  categoryKey: string;
  neighbourhoodName: string | null;
}

/** Search-as-you-type: up to 8 matching places. */
export async function suggestAction(q: string): Promise<Suggestion[]> {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return [];
  if (!(await hitAll([{ key: `suggest:${ipHash(await clientIp())}`, max: 300, windowSeconds: 600 }]).catch(() => true))) return [];
  const city = await requestCity();
  const res = await search(city.slug, city.defaultLocale, term).catch(() => ({ listings: [] as Suggestion[] }));
  return res.listings.slice(0, 8).map((l) => ({ slug: l.slug, name: l.name, categoryKey: l.categoryKey, neighbourhoodName: l.neighbourhoodName ?? null }));
}
