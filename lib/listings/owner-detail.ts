import "server-only";
import { sql } from "drizzle-orm";
import type { AiProfile, LocalisedText } from "@/db/schema/public";
import { one, rows } from "@/lib/data/sql";

export interface OwnerListingDetail {
  id: string;
  slug: string;
  name: string;
  shortDescription: LocalisedText;
  phone: string | null;
  website: string | null;
  priceLevel: number | null;
  logoUrl: string | null;
  longDescription: LocalisedText | null;
  whatsapp: string | null;
  socials: Record<string, string> | null;
  amenities: string[] | null;
  aiProfile: AiProfile | null;
  hours: { weekday: number; opens: string; closes: string }[];
  faqs: { question: LocalisedText; answer: LocalisedText }[];
}

/** Everything an owner can edit, including paid fields kept while a plan is lapsed. */
export async function ownerListingDetail(listingId: string): Promise<OwnerListingDetail | undefined> {
  const base = await one<OwnerListingDetail>(sql`
    SELECT l.id, l.slug, l.name, l.short_description AS "shortDescription", l.phone, l.website, l.price_level AS "priceLevel",
      p.logo_url AS "logoUrl", p.long_description AS "longDescription", p.whatsapp, p.socials, p.amenities, p.ai_profile AS "aiProfile"
    FROM listings l LEFT JOIN listing_profiles p ON p.listing_id = l.id WHERE l.id = ${listingId}`);
  if (!base) return undefined;
  const [hours, faqs] = await Promise.all([
    rows<OwnerListingDetail["hours"][number]>(sql`SELECT weekday, to_char(opens, 'HH24:MI') AS opens, to_char(closes, 'HH24:MI') AS closes FROM listing_hours WHERE listing_id = ${listingId} ORDER BY weekday, opens`),
    rows<OwnerListingDetail["faqs"][number]>(sql`SELECT question, answer FROM listing_faqs WHERE listing_id = ${listingId} ORDER BY sort`),
  ]);
  return { ...base, hours, faqs };
}

export async function ownerClaims(personId: string) {
  return rows<{ id: string; status: string; method: string; listingName: string; slug: string; createdAt: Date; reason: string | null }>(sql`
    SELECT c.id, c.status, c.method, l.name AS "listingName", l.slug, c.created_at AS "createdAt", c.reason
    FROM claims c JOIN listings l ON l.id = c.listing_id WHERE c.person_id = ${personId} ORDER BY c.created_at DESC LIMIT 20`);
}
