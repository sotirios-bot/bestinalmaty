import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { auditLog, listingHours, listingOwners, listingProfiles, listings } from "@/db/schema/public";
import { rows } from "@/lib/data/sql";
import type { CleanListing } from "./input";
import { slugify } from "./input";

export interface DuplicateCandidate {
  id: string;
  slug: string;
  name: string;
  address: string;
  claimed: boolean;
  distanceM: number | null;
  similarity: number;
}

/**
 * Possible duplicates: similar names (pg_trgm) in the city, ranked by
 * similarity; with a point, anything within 100 m with similarity > 0.6
 * counts as a duplicate.
 */
export async function findSimilarListings(cityId: string, name: string, point?: { lng: number; lat: number }, includePending = false): Promise<DuplicateCandidate[]> {
  const pt = point ? sql`ST_SetSRID(ST_MakePoint(${point.lng}, ${point.lat}), 4326)` : null;
  return rows<DuplicateCandidate>(sql`
    SELECT l.id, l.slug, l.name, l.address, l.claimed,
      ${pt ? sql`ST_Distance(l.location::geography, ${pt}::geography)` : sql`NULL::float`} AS "distanceM",
      similarity(lower(l.name), lower(${name})) AS similarity
    FROM listings l
    WHERE l.city_id = ${cityId} AND l.status IN ${includePending ? sql`('seeded','live','pending_review')` : sql`('seeded','live')`}
      AND (similarity(lower(l.name), lower(${name})) > 0.3 OR lower(l.name) LIKE ${"%" + name.toLowerCase().replace(/[%_\\]/g, "") + "%"})
    ORDER BY similarity DESC LIMIT 8`);
}

export function isDuplicate(c: DuplicateCandidate): boolean {
  return c.similarity > 0.6 && c.distanceM != null && c.distanceM <= 100;
}

async function uniqueSlug(cityId: string, name: string): Promise<string> {
  const base = slugify(name);
  const taken = await rows<{ slug: string }>(sql`SELECT slug FROM listings WHERE city_id = ${cityId} AND (slug = ${base} OR slug LIKE ${base + "-%"})`);
  const set = new Set(taken.map((t) => t.slug));
  if (!set.has(base)) return base;
  for (let i = 2; ; i++) if (!set.has(`${base}-${i}`)) return `${base}-${i}`;
}

/** Owner submission: always pending_review; nothing goes live without an admin. */
export async function createOwnerListing(cityId: string, personId: string, v: CleanListing, locale: string): Promise<{ id: string; slug: string }> {
  const db = getDb();
  const [cat] = await rows<{ id: string }>(sql`SELECT id FROM categories WHERE key = ${v.categoryKey}`);
  const slug = await uniqueSlug(cityId, v.name);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(listings)
      .values({
        cityId,
        slug,
        status: "pending_review",
        tier: "free",
        claimed: true,
        categoryId: cat.id,
        name: v.name,
        address: v.address,
        shortDescription: v.shortDescription ? { [locale]: v.shortDescription } : {},
        bestFor: v.bestFor ? { [locale]: v.bestFor } : {},
        starRating: v.starRating,
        requestedCategory: v.requestedCategory,
        location: `SRID=4326;POINT(${v.lng} ${v.lat})`,
        phone: v.phone,
        website: v.website,
        priceLevel: v.priceLevel,
        source: "owner",
      })
      .returning({ id: listings.id, slug: listings.slug });
    // WhatsApp lives with the Verified profile fields; it shows once the plan is active.
    if (v.whatsapp) await tx.insert(listingProfiles).values({ listingId: row.id, whatsapp: v.whatsapp });
    if (v.hours.length) await tx.insert(listingHours).values(v.hours.map((h) => ({ listingId: row.id, ...h })));
    await tx.insert(listingOwners).values({ listingId: row.id, personId });
    await tx.insert(auditLog).values({ cityId, actorId: personId, action: "listing.submit", entityType: "listing", entityId: row.id, after: { ...v } });
    return row;
  });
}

/** Listings a person owns (any status). */
export async function ownedListings(personId: string) {
  return rows<{
    id: string;
    slug: string;
    name: string;
    status: string;
    tier: string;
    paidUntil: Date | null;
    categoryKey: string;
    citySlug: string;
    pendingRevision: boolean;
    views30: number;
    clicks30: number;
  }>(sql`
    SELECT l.id, l.slug, l.name, l.status, l.tier, l.paid_until AS "paidUntil", c.key AS "categoryKey", ci.slug AS "citySlug",
      EXISTS (SELECT 1 FROM listing_revisions r WHERE r.listing_id = l.id AND r.status = 'pending') AS "pendingRevision",
      coalesce((SELECT sum(views)::int FROM listing_stats_daily s WHERE s.listing_id = l.id AND s.day > current_date - 30), 0) AS "views30",
      coalesce((SELECT sum(clicks_phone + clicks_website + clicks_whatsapp + clicks_social)::int FROM listing_stats_daily s WHERE s.listing_id = l.id AND s.day > current_date - 30), 0) AS "clicks30"
    FROM listing_owners o JOIN listings l ON l.id = o.listing_id
    JOIN categories c ON c.id = l.category_id JOIN cities ci ON ci.id = l.city_id
    WHERE o.person_id = ${personId} ORDER BY l.name`);
}

export async function isOwner(personId: string, listingId: string): Promise<boolean> {
  const r = await rows<{ ok: boolean }>(sql`SELECT true AS ok FROM listing_owners WHERE person_id = ${personId} AND listing_id = ${listingId}`);
  return r.length > 0;
}
