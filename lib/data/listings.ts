import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type { AiProfile, LocalisedText } from "@/db/schema/public";
import { tags } from "@/lib/cache-tags";
import { one, rows } from "./sql";

/** Localised jsonb text with English fallback. */
export const loc = (col: SQL, locale: string) => sql`coalesce(${col}->>${locale}, ${col}->>'en')`;

export interface ListingCard {
  id: string;
  slug: string;
  name: string;
  address: string;
  categoryKey: string;
  neighbourhoodSlug: string | null;
  neighbourhoodName: string | null;
  tier: "free" | "paid";
  verified: boolean;
  claimed: boolean;
  priceLevel: number | null;
  starRating: number | null;
  lng: number;
  lat: number;
  logoUrl: string | null;
}

/** Columns + joins shared by every listing card query. `ci` is the city, `l` the listing. */
function cardSelect(locale: string) {
  return sql`
    l.id, l.slug, l.name, l.address, c.key AS "categoryKey",
    n.slug AS "neighbourhoodSlug", ${loc(sql`n.name`, locale)} AS "neighbourhoodName",
    l.tier, (l.tier = 'paid' AND l.claimed AND l.paid_until > now()) AS verified, l.claimed,
    l.price_level AS "priceLevel", l.star_rating AS "starRating", ST_X(l.location) AS lng, ST_Y(l.location) AS lat,
    CASE WHEN l.tier = 'paid' AND l.claimed AND l.paid_until > now() THEN p.logo_url END AS "logoUrl"`;
}

function cardFrom(citySlug: string) {
  return sql`
    FROM listings l
    JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
    JOIN categories c ON c.id = l.category_id
    JOIN city_categories cc ON cc.city_id = ci.id AND cc.category_id = c.id AND cc.enabled
    LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
    LEFT JOIN listing_profiles p ON p.listing_id = l.id`;
}

const PUBLIC = sql`l.status IN ('seeded', 'live')`;
/** Verified businesses first, then A to Z. */
const ORDER_KEYS = sql`(l.tier = 'paid' AND l.claimed AND l.paid_until > now()) AS "rankVerified", l.name AS "rankName"`;
const ORDER = sql`(l.tier = 'paid' AND l.claimed AND l.paid_until > now()) DESC, l.name ASC`;

export async function listingsByCategory(
  citySlug: string,
  locale: string,
  categoryKey: string,
  opts: { neighbourhoodSlug?: string; limit?: number } = {},
): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND c.key = ${categoryKey}
      ${opts.neighbourhoodSlug ? sql`AND n.slug = ${opts.neighbourhoodSlug}` : sql``}
    ORDER BY ${ORDER}
    LIMIT ${opts.limit ?? 200}`);
}

export async function listingsInNeighbourhood(citySlug: string, locale: string, neighbourhoodSlug: string): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND n.slug = ${neighbourhoodSlug}
    ORDER BY ${ORDER}`);
}

/** Homepage "Best in Almaty": the top place of each category (verified first, then A to Z). */
export async function topPerCategory(citySlug: string, locale: string): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  return rows<ListingCard>(sql`
    SELECT DISTINCT ON ("categoryKey") * FROM (
      SELECT ${cardSelect(locale)}, ${ORDER_KEYS} ${cardFrom(citySlug)} WHERE ${PUBLIC}
    ) t
    ORDER BY "categoryKey", "rankVerified" DESC, "rankName" ASC`);
}

/** Newest public places. */
export async function latestListings(citySlug: string, locale: string, limit = 6): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC}
    ORDER BY l.published_at DESC NULLS LAST, l.name
    LIMIT ${limit}`);
}

export async function nearbyListings(citySlug: string, locale: string, listingId: string, limit = 6): Promise<(ListingCard & { distanceM: number })[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.listings(citySlug));
  return rows(sql`
    SELECT ${cardSelect(locale)}, ST_Distance(l.location::geography, src.location::geography) AS "distanceM"
    ${cardFrom(citySlug)}
    JOIN listings src ON src.id = ${listingId} AND src.category_id = l.category_id
    WHERE ${PUBLIC} AND l.id <> src.id AND ST_DWithin(l.location::geography, src.location::geography, 5000)
    ORDER BY l.location <-> src.location
    LIMIT ${limit}`);
}

export interface ListingDetail extends ListingCard {
  shortDescription: string | null;
  bestFor: string | null;
  schemaType: string;
  categoryId: string;
  neighbourhoodId: string | null;
  lastVerifiedAt: Date | null;
  source: string;
  phone: string | null;
  website: string | null;
  status: string;
  districtName: string | null;
  paidActive: boolean;
  longDescription: LocalisedText | null;
  socials: Record<string, string> | null;
  whatsapp: string | null;
  amenities: string[] | null;
  aiProfile: AiProfile | null;
  updatedAt: Date;
  hours: { weekday: number; opens: string; closes: string }[];
  photos: { url: string; alt: string }[];
  faqs: { question: string; answer: string }[];
}

/** Everything the listing page needs. Paid fields are null unless the plan is active. */
export async function listingBySlug(citySlug: string, locale: string, slug: string): Promise<ListingDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  const base = await one<ListingDetail>(sql`
    SELECT ${cardSelect(locale)}, l.phone, l.website, l.status, l.updated_at AS "updatedAt",
      nullif(${loc(sql`l.short_description`, locale)}, '') AS "shortDescription",
      nullif(${loc(sql`l.best_for`, locale)}, '') AS "bestFor", c.schema_type AS "schemaType",
      l.category_id AS "categoryId", l.neighbourhood_id AS "neighbourhoodId", l.last_verified_at AS "lastVerifiedAt", l.source,
      ${loc(sql`d.name`, locale)} AS "districtName",
      (l.tier = 'paid' AND l.claimed AND l.paid_until > now()) AS "paidActive",
      p.long_description AS "longDescription", p.socials, p.whatsapp, p.amenities, p.ai_profile AS "aiProfile"
    ${cardFrom(citySlug)}
    LEFT JOIN districts d ON d.id = n.district_id
    WHERE ${PUBLIC} AND l.slug = ${slug}`);
  if (!base) return null;
  cacheTag(tags.listing(base.id));
  const [hours, photos, faqs] = await Promise.all([
    rows<ListingDetail["hours"][number]>(sql`SELECT weekday, opens::text, closes::text FROM listing_hours WHERE listing_id = ${base.id} ORDER BY weekday, opens`),
    base.paidActive
      ? rows<ListingDetail["photos"][number]>(sql`SELECT url, ${loc(sql`alt`, locale)} AS alt FROM listing_photos WHERE listing_id = ${base.id} ORDER BY sort LIMIT 10`)
      : Promise.resolve([]),
    base.paidActive
      ? rows<ListingDetail["faqs"][number]>(sql`SELECT ${loc(sql`question`, locale)} AS question, ${loc(sql`answer`, locale)} AS answer FROM listing_faqs WHERE listing_id = ${base.id} ORDER BY sort LIMIT 6`)
      : Promise.resolve([]),
  ]);
  if (!base.paidActive) {
    base.longDescription = null;
    base.socials = null;
    base.whatsapp = null;
    base.amenities = null;
    base.aiProfile = null;
    base.website = null; // website is a paid-only field on the page (brief 8.2)
  }
  return { ...base, hours, photos, faqs };
}

/** Slugs of public listings, for static generation and sitemaps. */
export async function publicListingSlugs(citySlug: string): Promise<{ slug: string; updatedAt: Date; categoryKey: string }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.listings(citySlug));
  return rows(sql`
    SELECT l.slug, l.updated_at AS "updatedAt", c.key AS "categoryKey"
    FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
    JOIN categories c ON c.id = l.category_id
    WHERE ${PUBLIC} ORDER BY l.slug`);
}

export interface MapFeature {
  slug: string;
  name: string;
  categoryKey: string;
  verified: boolean;
  lng: number;
  lat: number;
}

/** Light payload for map pins. */
export async function mapListings(citySlug: string, locale: string): Promise<MapFeature[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  return rows<MapFeature>(sql`
    SELECT l.slug, l.name, "categoryKey", verified, lng, lat FROM (
      SELECT ${cardSelect(locale)} ${cardFrom(citySlug)} WHERE ${PUBLIC}
    ) l`);
}

export interface SearchEntry {
  slug: string;
  name: string;
  categoryKey: string;
  neighbourhoodName: string | null;
}

/** Every public place, names only: the search box filters this in the browser. */
export async function searchIndex(citySlug: string, locale: string): Promise<SearchEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug));
  return rows<SearchEntry>(sql`
    SELECT slug, name, "categoryKey", "neighbourhoodName" FROM (
      SELECT ${cardSelect(locale)}, ${ORDER_KEYS} ${cardFrom(citySlug)} WHERE ${PUBLIC}
    ) l ORDER BY "rankVerified" DESC, name`);
}

export interface SearchResults {
  listings: { slug: string; name: string; categoryKey: string; neighbourhoodName: string | null }[];
  neighbourhoods: { slug: string; name: string }[];
}

/** Fuzzy search over listing and neighbourhood names (pg_trgm). */
export async function search(citySlug: string, locale: string, q: string): Promise<SearchResults> {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return { listings: [], neighbourhoods: [] };
  const like = `%${term.replace(/[%_\\]/g, (c) => "\\" + c)}%`;
  const [listingsRes, neighbourhoodsRes] = await Promise.all([
    rows<SearchResults["listings"][number]>(sql`
      SELECT l.slug, l.name, c.key AS "categoryKey", ${loc(sql`n.name`, locale)} AS "neighbourhoodName"
      FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
      JOIN categories c ON c.id = l.category_id
      JOIN city_categories cc ON cc.city_id = ci.id AND cc.category_id = c.id AND cc.enabled
      LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
      WHERE ${PUBLIC} AND (l.name ILIKE ${like} OR word_similarity(${term}, l.name) > 0.4)
      ORDER BY (l.name ILIKE ${term + "%"}) DESC, word_similarity(${term}, l.name) DESC, l.name
      LIMIT 12`),
    rows<SearchResults["neighbourhoods"][number]>(sql`
      SELECT n.slug, ${loc(sql`n.name`, locale)} AS name
      FROM neighbourhoods n JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug}
      WHERE n.name::text ILIKE ${like} OR word_similarity(${term}, n.name->>'en') > 0.4
      ORDER BY word_similarity(${term}, n.name->>'en') DESC
      LIMIT 6`),
  ]);
  return { listings: listingsRes, neighbourhoods: neighbourhoodsRes };
}
