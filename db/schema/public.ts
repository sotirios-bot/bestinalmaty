import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { geometry, id } from "./types";

/**
 * Public (non-personal) data. Never store emails, phones or names here:
 * reference people only by their opaque `pii.people.id` (no cross-schema FK),
 * so the pii schema can move to a Kazakhstan-hosted database on its own.
 */

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

/** Localised text: { "en": "...", "ru": "..." } */
export type LocalisedText = Partial<Record<"en" | "ru" | "zh" | "kk", string>>;

export const cities = pgTable("cities", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<LocalisedText>().notNull(),
  domain: text("domain").notNull().unique(),
  timezone: text("timezone").notNull(),
  bounds: geometry("bounds", "Polygon").notNull(),
  ...timestamps,
});

export const categories = pgTable("categories", {
  id: id(),
  key: text("key").notNull().unique(),
  schemaType: text("schema_type").notNull(),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

/** Runtime on/off per city. Seeded from the city config; admins toggle it. */
export const cityCategories = pgTable(
  "city_categories",
  {
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
    enabled: boolean("enabled").notNull().default(true),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.cityId, t.categoryId] })],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    cityId: uuid("city_id").references(() => cities.id, { onDelete: "set null" }),
    /** pii.people.id of the admin (no FK: separate database later). */
    actorId: uuid("actor_id"),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_log_entity_idx").on(t.entityType, t.entityId), index("audit_log_created_idx").on(t.createdAt)],
);

/** Fixed-window rate limit counters. Keys hold hashes, never raw IPs or emails. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] }), index("rate_limits_window_idx").on(t.windowStart)],
);


// ─── Places ──────────────────────────────────────────────────────────────

/** Administrative districts (audany), from OSM admin_level 9. */
export const districts = pgTable(
  "districts",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: jsonb("name").$type<LocalisedText>().notNull(),
    osmId: bigint("osm_id", { mode: "number" }),
    geom: geometry("geom", "MultiPolygon").notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("districts_city_slug_uq").on(t.cityId, t.slug), index("districts_geom_gix").using("gist", t.geom)],
);

/** Microdistricts / neighbourhoods. Geometry from OSM or hand-drawn. */
export const neighbourhoods = pgTable(
  "neighbourhoods",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    districtId: uuid("district_id").references(() => districts.id, { onDelete: "set null" }),
    slug: text("slug").notNull(),
    name: jsonb("name").$type<LocalisedText>().notNull(),
    /** Admin-editable editorial intro. */
    intro: jsonb("intro").$type<LocalisedText>().notNull().default({}),
    geom: geometry("geom", "MultiPolygon").notNull(),
    geomSource: text("geom_source").$type<"osm" | "manual" | "estimated">().notNull().default("osm"),
    osmId: bigint("osm_id", { mode: "number" }),
    ...timestamps,
  },
  (t) => [uniqueIndex("neighbourhoods_city_slug_uq").on(t.cityId, t.slug), index("neighbourhoods_geom_gix").using("gist", t.geom)],
);

export const LISTING_STATUSES = ["seeded", "pending_review", "live", "rejected", "suspended"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
/** Statuses shown to the public. Seeded listings are verified-to-exist free listings. */
export const PUBLIC_STATUSES: ListingStatus[] = ["seeded", "live"];
export type ListingTier = "free" | "paid";
/** "demo" rows come only from `pnpm seed:demo` (local preview; refused on non-local databases). */
export type ListingSource = "google" | "2gis" | "owner" | "admin" | "osm" | "demo";

export const listings = pgTable(
  "listings",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    status: text("status").$type<ListingStatus>().notNull().default("pending_review"),
    tier: text("tier").$type<ListingTier>().notNull().default("free"),
    claimed: boolean("claimed").notNull().default(false),
    categoryId: uuid("category_id").notNull().references(() => categories.id),
    /** Set by the DB trigger from `location` (point-in-polygon). */
    neighbourhoodId: uuid("neighbourhood_id").references(() => neighbourhoods.id, { onDelete: "set null" }),
    /** null = inside a polygon; "nearest" = in a gap, nearest within 300 m; "none" = needs an admin; "manual" = set by an admin. */
    neighbourhoodFlag: text("neighbourhood_flag").$type<"nearest" | "none" | "manual">(),
    name: text("name").notNull(),
    address: text("address").notNull(),
    /** Free-plan short description (≤ 300 chars). Seeded listings have none: we never invent copy. */
    shortDescription: jsonb("short_description").$type<LocalisedText>().notNull().default({}),
    location: geometry("location", "Point").notNull(),
    /** E.164 */
    phone: text("phone"),
    website: text("website"),
    priceLevel: smallint("price_level"),
    /** Official hotel star rating (1-5) as declared by the owner. Never guessed. */
    starRating: smallint("star_rating"),
    /** Short "best for" line, e.g. "Families, business trips". Owner-written. */
    bestFor: jsonb("best_for").$type<LocalisedText>().notNull().default({}),
    /** Typed category when the owner picked "Other"; an admin re-files it. */
    requestedCategory: text("requested_category"),
    paidUntil: timestamp("paid_until", { withTimezone: true }),
    /** When paid content was hidden after expiry; purged 90 days later. */
    paidHiddenAt: timestamp("paid_hidden_at", { withTimezone: true }),
    source: text("source").$type<ListingSource>().notNull(),
    sourcePlaceIds: jsonb("source_place_ids").$type<Record<string, string>>().notNull().default({}),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("listings_city_slug_uq").on(t.cityId, t.slug),
    index("listings_location_gix").using("gist", t.location),
    index("listings_city_category_idx").on(t.cityId, t.categoryId, t.status),
    index("listings_neighbourhood_idx").on(t.neighbourhoodId),
    index("listings_name_trgm").using("gin", sql`${t.name} gin_trgm_ops`),
    check("listings_price_level_ck", sql`${t.priceLevel} is null or ${t.priceLevel} between 1 and 4`),
    check("listings_star_rating_ck", sql`${t.starRating} is null or ${t.starRating} between 1 and 5`),
  ],
);

/** Opening hours. weekday: 0 = Monday … 6 = Sunday. closes < opens means past midnight. */
export const listingHours = pgTable(
  "listing_hours",
  {
    id: id(),
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    weekday: smallint("weekday").notNull(),
    opens: time("opens").notNull(),
    closes: time("closes").notNull(),
  },
  (t) => [index("listing_hours_listing_idx").on(t.listingId), check("listing_hours_weekday_ck", sql`${t.weekday} between 0 and 6`)],
);

export interface AiProfile {
  oneLiner?: string;
  whoFor?: string;
  different?: string;
  signatureItems?: string[];
  priceExamples?: { item: string; priceKZT: number }[];
  languages?: string[];
  paymentMethods?: string[];
}

/** Paid-plan content. Hidden (not deleted) when the plan lapses; purged after 90 days. */
export const listingProfiles = pgTable("listing_profiles", {
  listingId: uuid("listing_id").primaryKey().references(() => listings.id, { onDelete: "cascade" }),
  logoUrl: text("logo_url"),
  longDescription: jsonb("long_description").$type<LocalisedText>().notNull().default({}),
  socials: jsonb("socials").$type<Partial<Record<"instagram" | "tiktok" | "facebook" | "youtube", string>>>().notNull().default({}),
  whatsapp: text("whatsapp"),
  amenities: text("amenities").array().notNull().default([]),
  aiProfile: jsonb("ai_profile").$type<AiProfile>().notNull().default({}),
  ...timestamps,
});

export const listingPhotos = pgTable(
  "listing_photos",
  {
    id: id(),
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: jsonb("alt").$type<LocalisedText>().notNull(),
    sort: smallint("sort").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("listing_photos_listing_idx").on(t.listingId)],
);

export const listingFaqs = pgTable(
  "listing_faqs",
  {
    id: id(),
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    question: jsonb("question").$type<LocalisedText>().notNull(),
    answer: jsonb("answer").$type<LocalisedText>().notNull(),
    sort: smallint("sort").notNull().default(0),
  },
  (t) => [index("listing_faqs_listing_idx").on(t.listingId)],
);

/** Who manages a listing. One person can manage many (chains). person_id → pii.people. */
export const listingOwners = pgTable(
  "listing_owners",
  {
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    personId: uuid("person_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.listingId, t.personId] }), index("listing_owners_person_idx").on(t.personId)],
);

/** Owner edits to a live listing, waiting for admin review. */
export const listingRevisions = pgTable(
  "listing_revisions",
  {
    id: id(),
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    personId: uuid("person_id").notNull(),
    changes: jsonb("changes").$type<Record<string, unknown>>().notNull(),
    status: text("status").$type<"pending" | "approved" | "rejected">().notNull().default("pending"),
    reason: text("reason"),
    reviewedBy: uuid("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("listing_revisions_status_idx").on(t.status)],
);

export type ClaimMethod = "code_email" | "code_phone" | "document";
export type ClaimStatus = "pending_verification" | "pending_review" | "approved" | "rejected";

export const claims = pgTable(
  "claims",
  {
    id: id(),
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    personId: uuid("person_id").notNull(),
    method: text("method").$type<ClaimMethod>().notNull(),
    status: text("status").$type<ClaimStatus>().notNull().default("pending_verification"),
    /** Private blob path; deleted 90 days after the decision. */
    evidencePath: text("evidence_path"),
    plan: text("plan").$type<ListingTier>().notNull().default("free"),
    reason: text("reason"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    reviewedBy: uuid("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("claims_status_idx").on(t.status), index("claims_listing_idx").on(t.listingId)],
);

/** Editorial intros for category and category×neighbourhood pages (admin-editable). */
export const pageIntros = pgTable(
  "page_intros",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "cascade" }),
    neighbourhoodId: uuid("neighbourhood_id").references(() => neighbourhoods.id, { onDelete: "cascade" }),
    intro: jsonb("intro").$type<LocalisedText>().notNull(),
    ...timestamps,
  },
  (t) => [unique("page_intros_uq").on(t.cityId, t.categoryId, t.neighbourhoodId).nullsNotDistinct()],
);

// ─── Votes ───────────────────────────────────────────────────────────────

export type VoteTargetType = "listing" | "neighbourhood";

/** One active vote per voter per target (partial unique indexes). voter_id → pii.people. */
export const votes = pgTable(
  "votes",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    voterId: uuid("voter_id").notNull(),
    listingId: uuid("listing_id").references(() => listings.id, { onDelete: "cascade" }),
    neighbourhoodId: uuid("neighbourhood_id").references(() => neighbourhoods.id, { onDelete: "cascade" }),
    value: smallint("value").notNull(),
    /** Last time the vote was cast or changed. */
    castAt: timestamp("cast_at", { withTimezone: true }).notNull().defaultNow(),
    /** Calendar month of castAt in the city's timezone, e.g. "2026-12". */
    monthKey: text("month_key").notNull(),
    ipHash: text("ip_hash"),
    removedAt: timestamp("removed_at", { withTimezone: true }),
    removedReason: text("removed_reason"),
  },
  (t) => [
    check("votes_value_ck", sql`${t.value} in (-1, 1)`),
    check("votes_one_target_ck", sql`(${t.listingId} is null) <> (${t.neighbourhoodId} is null)`),
    uniqueIndex("votes_voter_listing_uq").on(t.voterId, t.listingId).where(sql`${t.removedAt} is null and ${t.listingId} is not null`),
    uniqueIndex("votes_voter_neighbourhood_uq")
      .on(t.voterId, t.neighbourhoodId)
      .where(sql`${t.removedAt} is null and ${t.neighbourhoodId} is not null`),
    index("votes_listing_idx").on(t.listingId, t.monthKey),
    index("votes_neighbourhood_idx").on(t.neighbourhoodId, t.monthKey),
    index("votes_cast_at_idx").on(t.castAt),
  ],
);

/** All-time tallies, recomputed from `votes` whenever a target's votes change. */
export const voteTallies = pgTable(
  "vote_tallies",
  {
    targetType: text("target_type").$type<VoteTargetType>().notNull(),
    targetId: uuid("target_id").notNull(),
    up: integer("up").notNull().default(0),
    down: integer("down").notNull().default(0),
    /** Wilson lower bound × 100, null with no votes. */
    score: doublePrecision("score"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.targetType, t.targetId] }), index("vote_tallies_score_idx").on(t.targetType, t.score)],
);

export const voteTalliesMonthly = pgTable(
  "vote_tallies_monthly",
  {
    targetType: text("target_type").$type<VoteTargetType>().notNull(),
    targetId: uuid("target_id").notNull(),
    monthKey: text("month_key").notNull(),
    up: integer("up").notNull().default(0),
    down: integer("down").notNull().default(0),
    score: doublePrecision("score"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.targetType, t.targetId, t.monthKey] }), index("vote_tallies_monthly_idx").on(t.monthKey, t.targetType)],
);

export const fraudFlags = pgTable(
  "fraud_flags",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    targetType: text("target_type").$type<VoteTargetType>().notNull(),
    targetId: uuid("target_id").notNull(),
    kind: text("kind").$type<"spike" | "ip_cluster">().notNull(),
    details: jsonb("details").$type<Record<string, unknown>>().notNull(),
    status: text("status").$type<"open" | "dismissed" | "actioned">().notNull().default("open"),
    resolvedBy: uuid("resolved_by"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("fraud_flags_status_idx").on(t.status)],
);

// ─── Videos ──────────────────────────────────────────────────────────────

export const videos = pgTable(
  "videos",
  {
    id: id(),
    cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
    youtubeId: text("youtube_id").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    durationS: integer("duration_s").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    isShort: boolean("is_short").notNull().default(false),
    /** Admin override: hide from the site. */
    hidden: boolean("hidden").notNull().default(false),
    /** Admin override: a long video wrongly detected as a Short. */
    notShort: boolean("not_short").notNull().default(false),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("videos_city_youtube_uq").on(t.cityId, t.youtubeId), uniqueIndex("videos_city_slug_uq").on(t.cityId, t.slug)],
);

export const videoTags = pgTable(
  "video_tags",
  {
    id: id(),
    videoId: uuid("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
    listingId: uuid("listing_id").references(() => listings.id, { onDelete: "cascade" }),
    neighbourhoodId: uuid("neighbourhood_id").references(() => neighbourhoods.id, { onDelete: "cascade" }),
    startS: integer("start_s"),
  },
  (t) => [
    check("video_tags_one_target_ck", sql`(${t.listingId} is null) <> (${t.neighbourhoodId} is null)`),
    index("video_tags_video_idx").on(t.videoId),
    index("video_tags_listing_idx").on(t.listingId),
    index("video_tags_neighbourhood_idx").on(t.neighbourhoodId),
  ],
);

// ─── Payments ────────────────────────────────────────────────────────────

export type PaymentStatus = "paid" | "failed" | "refunded" | "cancelled";

export const payments = pgTable(
  "payments",
  {
    id: id(),
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    personId: uuid("person_id").notNull(),
    payproOrderId: text("paypro_order_id").notNull(),
    payproSubscriptionId: text("paypro_subscription_id"),
    amountKZT: integer("amount_kzt").notNull(),
    status: text("status").$type<PaymentStatus>().notNull(),
    periodStart: timestamp("period_start", { withTimezone: true }),
    periodEnd: timestamp("period_end", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payments_listing_idx").on(t.listingId), index("payments_order_idx").on(t.payproOrderId)],
);

/** Raw IPN log. `eventKey` makes processing idempotent. */
export const paymentEvents = pgTable("payment_events", {
  id: id(),
  eventKey: text("event_key").notNull().unique(),
  ipnType: text("ipn_type").notNull(),
  payload: jsonb("payload").$type<Record<string, string>>().notNull(),
  signatureOk: boolean("signature_ok").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Renewal/expiry reminder emails already sent (one per kind per period). */
export const planReminders = pgTable(
  "plan_reminders",
  {
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    kind: text("kind").$type<"14d" | "3d" | "expired">().notNull(),
    periodEnd: timestamp("period_end", { withTimezone: true }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.listingId, t.kind, t.periodEnd] })],
);

// ─── Stats & seeding ─────────────────────────────────────────────────────

/** First-party, cookieless counters for the owner dashboard. */
export const listingStatsDaily = pgTable(
  "listing_stats_daily",
  {
    listingId: uuid("listing_id").notNull().references(() => listings.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    views: integer("views").notNull().default(0),
    clicksPhone: integer("clicks_phone").notNull().default(0),
    clicksWebsite: integer("clicks_website").notNull().default(0),
    clicksWhatsapp: integer("clicks_whatsapp").notNull().default(0),
    clicksSocial: integer("clicks_social").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.listingId, t.day] })],
);

export const seedRuns = pgTable("seed_runs", {
  id: id(),
  cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
  status: text("status").$type<"dry_run" | "approved" | "imported" | "discarded" | "failed">().notNull().default("dry_run"),
  categories: text("categories").array().notNull(),
  stats: jsonb("stats").$type<Record<string, number>>().notNull().default({}),
  createdBy: uuid("created_by"),
  approvedBy: uuid("approved_by"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  importedAt: timestamp("imported_at", { withTimezone: true }),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const seedCandidates = pgTable(
  "seed_candidates",
  {
    id: id(),
    runId: uuid("run_id").notNull().references(() => seedRuns.id, { onDelete: "cascade" }),
    categoryKey: text("category_key").notNull(),
    name: text("name").notNull(),
    address: text("address").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    phone: text("phone"),
    website: text("website"),
    googlePlaceId: text("google_place_id"),
    twogisId: text("twogis_id"),
    nameSimilarity: doublePrecision("name_similarity"),
    distanceM: doublePrecision("distance_m"),
    decision: text("decision").$type<"import" | "skip">().notNull(),
    reason: text("reason").notNull(),
    /** Admin can exclude single rows before approving the run. */
    excluded: boolean("excluded").notNull().default(false),
  },
  (t) => [index("seed_candidates_run_idx").on(t.runId)],
);

/** Saved progress for the add-listing wizard (no personal data: contact fields live in pii once submitted). */
export const wizardDrafts = pgTable("wizard_drafts", {
  id: id(),
  cityId: uuid("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
  personId: uuid("person_id").notNull(),
  step: smallint("step").notNull().default(1),
  data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
  ...timestamps,
});
