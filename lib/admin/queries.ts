import "server-only";
import { notFound } from "next/navigation";
import { sql } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { adminSession } from "@/lib/auth/guards";
import { rows } from "@/lib/data/sql";

/** Every admin read calls this first (pages are also wrapped in AdminGate). */
export async function assertAdmin() {
  const s = await adminSession();
  if (!s) notFound();
  return s;
}

export async function reviewQueue(citySlug: string) {
  await assertAdmin();
  const [pending, revisions] = await Promise.all([
    rows<{ id: string; slug: string; name: string; address: string; categoryKey: string; phone: string | null; website: string | null; lat: number; lng: number; neighbourhood: string | null; flag: string | null; shortDescription: unknown; bestFor: unknown; starRating: number | null; requestedCategory: string | null; whatsapp: string | null; createdAt: Date; duplicates: { name: string; slug: string; d: number }[] }>(sql`
      SELECT l.id, l.slug, l.name, l.address, c.key AS "categoryKey", l.phone, l.website, ST_Y(l.location) AS lat, ST_X(l.location) AS lng,
        n.name->>'en' AS neighbourhood, l.neighbourhood_flag AS flag, l.short_description AS "shortDescription", l.best_for AS "bestFor",
        l.star_rating AS "starRating", l.requested_category AS "requestedCategory", (SELECT p.whatsapp FROM listing_profiles p WHERE p.listing_id = l.id) AS whatsapp, l.created_at AS "createdAt",
        coalesce((SELECT json_agg(json_build_object('name', o.name, 'slug', o.slug, 'd', round(ST_Distance(o.location::geography, l.location::geography))))
          FROM listings o WHERE o.city_id = l.city_id AND o.id <> l.id AND ST_DWithin(o.location::geography, l.location::geography, 150) AND similarity(o.name, l.name) > 0.4), '[]') AS duplicates
      FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug} JOIN categories c ON c.id = l.category_id
      LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
      WHERE l.status = 'pending_review' ORDER BY l.created_at`),
    rows<{ id: string; listingId: string; name: string; slug: string; changes: Record<string, unknown>; createdAt: Date }>(sql`
      SELECT r.id, r.listing_id AS "listingId", l.name, l.slug, r.changes, r.created_at AS "createdAt"
      FROM listing_revisions r JOIN listings l ON l.id = r.listing_id JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
      WHERE r.status = 'pending' ORDER BY r.created_at`),
  ]);
  return { pending, revisions };
}

export async function adminListings(citySlug: string, q: string, filter: string) {
  await assertAdmin();
  const like = `%${q.replace(/[%_\\]/g, "")}%`;
  return rows<{ id: string; slug: string; name: string; address: string; status: string; tier: string; claimed: boolean; categoryKey: string; neighbourhoodId: string | null; neighbourhood: string | null; flag: string | null; lat: number; lng: number; source: string; paidUntil: Date | null }>(sql`
    SELECT l.id, l.slug, l.name, l.address, l.status, l.tier, l.claimed, c.key AS "categoryKey", l.neighbourhood_id AS "neighbourhoodId",
      n.name->>'en' AS neighbourhood, l.neighbourhood_flag AS flag, ST_Y(l.location) AS lat, ST_X(l.location) AS lng, l.source, l.paid_until AS "paidUntil"
    FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug} JOIN categories c ON c.id = l.category_id
    LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
    WHERE (${q} = '' OR l.name ILIKE ${like} OR l.slug ILIKE ${like})
      AND (${filter} = '' OR (${filter} = 'flagged' AND l.neighbourhood_flag IN ('nearest','none')) OR l.status = ${filter} OR l.tier = ${filter})
    ORDER BY l.updated_at DESC LIMIT 100`);
}

export async function adminVideos(citySlug: string) {
  await assertAdmin();
  return rows<{ id: string; slug: string; youtubeId: string; title: string; durationS: number; isShort: boolean; hidden: boolean; notShort: boolean; publishedAt: Date }>(sql`
    SELECT v.id, v.slug, v.youtube_id AS "youtubeId", v.title, v.duration_s AS "durationS", v.is_short AS "isShort", v.hidden, v.not_short AS "notShort", v.published_at AS "publishedAt"
    FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug} ORDER BY v.published_at DESC LIMIT 200`);
}

export async function adminMessages(citySlug: string) {
  await assertAdmin();
  return (await getPiiDb().execute(sql`
    SELECT id, kind, name, email, company, message, handled_at AS "handledAt", created_at AS "createdAt"
    FROM pii.contact_messages WHERE city_slug = ${citySlug} ORDER BY created_at DESC LIMIT 100`)) as unknown as {
    id: string; kind: string; name: string; email: string; company: string | null; message: string; handledAt: Date | null; createdAt: Date;
  }[];
}

export async function neighbourhoodOptions(citySlug: string) {
  return rows<{ id: string; name: string }>(sql`SELECT n.id, n.name->>'en' AS name FROM neighbourhoods n JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug} ORDER BY 2`);
}
