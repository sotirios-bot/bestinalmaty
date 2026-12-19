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
  lng: number;
  lat: number;
  up: number;
  down: number;
  score: number | null;
  monthUp: number;
  monthDown: number;
  monthScore: number | null;
  hasVideo: boolean;
  logoUrl: string | null;
}

/** Columns + joins shared by every listing card query. `ci` is the city, `l` the listing. */
function cardSelect(locale: string) {
  return sql`
    l.id, l.slug, l.name, l.address, c.key AS "categoryKey",
    n.slug AS "neighbourhoodSlug", ${loc(sql`n.name`, locale)} AS "neighbourhoodName",
    l.tier, (l.tier = 'paid' AND l.claimed AND l.paid_until > now()) AS verified, l.claimed,
    l.price_level AS "priceLevel", ST_X(l.location) AS lng, ST_Y(l.location) AS lat,
    coalesce(t.up, 0) AS up, coalesce(t.down, 0) AS down, t.score,
    coalesce(m.up, 0) AS "monthUp", coalesce(m.down, 0) AS "monthDown", m.score AS "monthScore",
    EXISTS (SELECT 1 FROM video_tags vt JOIN videos v ON v.id = vt.video_id AND NOT v.hidden AND (NOT v.is_short OR v.not_short)
            WHERE vt.listing_id = l.id) AS "hasVideo",
    CASE WHEN l.tier = 'paid' AND l.claimed AND l.paid_until > now() THEN p.logo_url END AS "logoUrl"`;
}

function cardFrom(citySlug: string) {
  return sql`
    FROM listings l
    JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
    JOIN categories c ON c.id = l.category_id
    JOIN city_categories cc ON cc.city_id = ci.id AND cc.category_id = c.id AND cc.enabled
    LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
    LEFT JOIN listing_profiles p ON p.listing_id = l.id
    LEFT JOIN vote_tallies t ON t.target_type = 'listing' AND t.target_id = l.id
    LEFT JOIN vote_tallies_monthly m ON m.target_type = 'listing' AND m.target_id = l.id
      AND m.month_key = to_char(now() AT TIME ZONE ci.timezone, 'YYYY-MM')`;
}

const PUBLIC = sql`l.status IN ('seeded', 'live')`;
const BY_SCORE = sql`t.score DESC NULLS LAST, coalesce(t.up, 0) DESC, l.name ASC`;
const BY_MONTH = sql`m.score DESC NULLS LAST, coalesce(m.up, 0) + coalesce(m.down, 0) DESC, l.name ASC`;

export type ListingSort = "score" | "trending" | "name";

export async function listingsByCategory(
  citySlug: string,
  locale: string,
  categoryKey: string,
  opts: { neighbourhoodSlug?: string; sort?: ListingSort; limit?: number } = {},
): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  const order = opts.sort === "trending" ? BY_MONTH : opts.sort === "name" ? sql`l.name ASC` : BY_SCORE;
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND c.key = ${categoryKey}
      ${opts.neighbourhoodSlug ? sql`AND n.slug = ${opts.neighbourhoodSlug}` : sql``}
    ORDER BY ${order}
    LIMIT ${opts.limit ?? 200}`);
}

export async function listingsInNeighbourhood(citySlug: string, locale: string, neighbourhoodSlug: string): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND n.slug = ${neighbourhoodSlug}
    ORDER BY ${BY_SCORE}`);
}

/** Places with the best monthly score (min. monthly votes so one vote can't top the chart). */
export async function trendingListings(citySlug: string, locale: string, opts: { limit?: number; categoryKey?: string; minVotes?: number } = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND coalesce(m.up, 0) + coalesce(m.down, 0) >= ${opts.minVotes ?? 3}
      ${opts.categoryKey ? sql`AND c.key = ${opts.categoryKey}` : sql``}
    ORDER BY ${BY_MONTH}
    LIMIT ${opts.limit ?? 10}`);
}

/** All-time leaders. */
export async function topListings(citySlug: string, locale: string, opts: { limit?: number; categoryKey?: string; neighbourhoodSlug?: string } = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND t.score IS NOT NULL
      ${opts.categoryKey ? sql`AND c.key = ${opts.categoryKey}` : sql``}
      ${opts.neighbourhoodSlug ? sql`AND n.slug = ${opts.neighbourhoodSlug}` : sql``}
    ORDER BY ${BY_SCORE}
    LIMIT ${opts.limit ?? 10}`);
}

/** The all-time #1 in each enabled category (leaderboard teaser). */
export async function categoryLeaders(citySlug: string, locale: string): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  return rows<ListingCard>(sql`
    SELECT DISTINCT ON (c.sort) ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND t.score IS NOT NULL
    ORDER BY c.sort, ${BY_SCORE}`);
}

export async function listingCardsByIds(citySlug: string, locale: string, ids: string[]): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  if (!ids.length) return [];
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND l.id IN (${sql.join(ids.map((id) => sql`${id}::uuid`), sql`, `)})`);
}

export async function listingCardsBySlugs(citySlug: string, locale: string, slugs: string[]): Promise<ListingCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug));
  if (!slugs.length) return [];
  return rows<ListingCard>(sql`
    SELECT ${cardSelect(locale)} ${cardFrom(citySlug)}
    WHERE ${PUBLIC} AND l.slug IN (${sql.join(slugs.map((s) => sql`${s}`), sql`, `)})`);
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
  videos: { slug: string; youtubeId: string; title: string; startS: number | null; publishedAt: Date }[];
}

/** Everything the listing page needs. Paid fields are null unless the plan is active. */
export async function listingBySlug(citySlug: string, locale: string, slug: string): Promise<ListingDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug), tags.videos(citySlug));
  const base = await one<ListingDetail>(sql`
    SELECT ${cardSelect(locale)}, l.phone, l.website, l.status, l.updated_at AS "updatedAt",
      nullif(${loc(sql`l.short_description`, locale)}, '') AS "shortDescription", c.schema_type AS "schemaType",
      l.category_id AS "categoryId", l.neighbourhood_id AS "neighbourhoodId", l.last_verified_at AS "lastVerifiedAt", l.source,
      ${loc(sql`d.name`, locale)} AS "districtName",
      (l.tier = 'paid' AND l.claimed AND l.paid_until > now()) AS "paidActive",
      p.long_description AS "longDescription", p.socials, p.whatsapp, p.amenities, p.ai_profile AS "aiProfile"
    ${cardFrom(citySlug)}
    LEFT JOIN districts d ON d.id = n.district_id
    WHERE ${PUBLIC} AND l.slug = ${slug}`);
  if (!base) return null;
  cacheTag(tags.listing(base.id));
  const [hours, photos, faqs, videos] = await Promise.all([
    rows<ListingDetail["hours"][number]>(sql`SELECT weekday, opens::text, closes::text FROM listing_hours WHERE listing_id = ${base.id} ORDER BY weekday, opens`),
    base.paidActive
      ? rows<ListingDetail["photos"][number]>(sql`SELECT url, ${loc(sql`alt`, locale)} AS alt FROM listing_photos WHERE listing_id = ${base.id} ORDER BY sort LIMIT 10`)
      : Promise.resolve([]),
    base.paidActive
      ? rows<ListingDetail["faqs"][number]>(sql`SELECT ${loc(sql`question`, locale)} AS question, ${loc(sql`answer`, locale)} AS answer FROM listing_faqs WHERE listing_id = ${base.id} ORDER BY sort LIMIT 6`)
      : Promise.resolve([]),
    rows<ListingDetail["videos"][number]>(sql`
      SELECT v.slug, v.youtube_id AS "youtubeId", v.title, vt.start_s AS "startS", v.published_at AS "publishedAt"
      FROM video_tags vt JOIN videos v ON v.id = vt.video_id AND NOT v.hidden AND (NOT v.is_short OR v.not_short)
      WHERE vt.listing_id = ${base.id} ORDER BY v.published_at DESC`),
  ]);
  if (!base.paidActive) {
    base.longDescription = null;
    base.socials = null;
    base.whatsapp = null;
    base.amenities = null;
    base.aiProfile = null;
    base.website = null; // website is a paid-only field on the page (brief 8.2)
  }
  return { ...base, hours, photos, faqs, videos };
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
  hasVideo: boolean;
  score: number | null;
  lng: number;
  lat: number;
}

/** Light payload for map pins. */
export async function mapListings(citySlug: string, locale: string): Promise<MapFeature[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.listings(citySlug), tags.votes(citySlug), tags.videos(citySlug));
  return rows<MapFeature>(sql`
    SELECT l.slug, l.name, "categoryKey", verified, "hasVideo", score, lng, lat FROM (
      SELECT ${cardSelect(locale)} ${cardFrom(citySlug)} WHERE ${PUBLIC}
    ) l`);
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

/** Category × neighbourhood pairs with at least `min` public listings (programmatic pages). */
export async function categoryNeighbourhoodPairs(citySlug: string, locale: string, min = 3): Promise<{ categoryKey: string; neighbourhoodSlug: string; neighbourhoodName: string; count: number }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.listings(citySlug), tags.neighbourhoods(citySlug));
  return rows(sql`
    SELECT c.key AS "categoryKey", n.slug AS "neighbourhoodSlug", ${loc(sql`n.name`, locale)} AS "neighbourhoodName", count(*)::int AS count
    FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
    JOIN categories c ON c.id = l.category_id
    JOIN city_categories cc ON cc.city_id = ci.id AND cc.category_id = c.id AND cc.enabled
    JOIN neighbourhoods n ON n.id = l.neighbourhood_id
    WHERE ${PUBLIC}
    GROUP BY c.key, n.slug, n.name
    HAVING count(*) >= ${min}
    ORDER BY c.key, count(*) DESC`);
}

/** Admin-written intro for a category, a neighbourhood, or the pair. */
export async function pageIntro(citySlug: string, locale: string, categoryKey: string | null, neighbourhoodSlug: string | null): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.listings(citySlug), tags.neighbourhoods(citySlug));
  const row = await one<{ intro: string | null }>(sql`
    SELECT nullif(${loc(sql`pi.intro`, locale)}, '') AS intro FROM page_intros pi
    JOIN cities ci ON ci.id = pi.city_id AND ci.slug = ${citySlug}
    LEFT JOIN categories c ON c.id = pi.category_id
    LEFT JOIN neighbourhoods n ON n.id = pi.neighbourhood_id
    WHERE ${categoryKey ? sql`c.key = ${categoryKey}` : sql`pi.category_id IS NULL`}
      AND ${neighbourhoodSlug ? sql`n.slug = ${neighbourhoodSlug}` : sql`pi.neighbourhood_id IS NULL`}`);
  return row?.intro ?? null;
}
