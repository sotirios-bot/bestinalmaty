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

export async function adminCounts(citySlug: string) {
  await assertAdmin();
  const [r] = await rows<Record<string, number>>(sql`
    SELECT
      (SELECT count(*)::int FROM listings l JOIN cities c ON c.id = l.city_id AND c.slug = ${citySlug} WHERE l.status = 'pending_review') AS "pendingListings",
      (SELECT count(*)::int FROM listing_revisions r JOIN listings l ON l.id = r.listing_id JOIN cities c ON c.id = l.city_id AND c.slug = ${citySlug} WHERE r.status = 'pending') AS "pendingRevisions",
      (SELECT count(*)::int FROM claims k JOIN listings l ON l.id = k.listing_id JOIN cities c ON c.id = l.city_id AND c.slug = ${citySlug} WHERE k.status = 'pending_review') AS "pendingClaims",
      (SELECT count(*)::int FROM fraud_flags f JOIN cities c ON c.id = f.city_id AND c.slug = ${citySlug} WHERE f.status = 'open') AS "openFlags",
      (SELECT count(*)::int FROM listings l JOIN cities c ON c.id = l.city_id AND c.slug = ${citySlug} WHERE l.status IN ('seeded','live')) AS "publicListings",
      (SELECT count(*)::int FROM listings l JOIN cities c ON c.id = l.city_id AND c.slug = ${citySlug} WHERE l.neighbourhood_flag IN ('nearest','none')) AS "flaggedNeighbourhoods",
      (SELECT count(*)::int FROM votes v JOIN cities c ON c.id = v.city_id AND c.slug = ${citySlug} WHERE v.removed_at IS NULL AND v.cast_at > now() - interval '24 hours') AS "votes24h",
      (SELECT count(*)::int FROM seed_runs s JOIN cities c ON c.id = s.city_id AND c.slug = ${citySlug} WHERE s.status = 'dry_run') AS "seedRuns"`);
  const [m] = (await getPiiDb().execute(sql`SELECT count(*)::int AS n FROM pii.contact_messages WHERE city_slug = ${citySlug} AND handled_at IS NULL`)) as unknown as { n: number }[];
  return { ...(r ?? {}), unreadMessages: m?.n ?? 0 } as Record<string, number>;
}

export async function reviewQueue(citySlug: string) {
  await assertAdmin();
  const [pending, revisions, claims] = await Promise.all([
    rows<{ id: string; slug: string; name: string; address: string; categoryKey: string; phone: string | null; website: string | null; lat: number; lng: number; neighbourhood: string | null; flag: string | null; shortDescription: unknown; createdAt: Date; duplicates: { name: string; slug: string; d: number }[] }>(sql`
      SELECT l.id, l.slug, l.name, l.address, c.key AS "categoryKey", l.phone, l.website, ST_Y(l.location) AS lat, ST_X(l.location) AS lng,
        n.name->>'en' AS neighbourhood, l.neighbourhood_flag AS flag, l.short_description AS "shortDescription", l.created_at AS "createdAt",
        coalesce((SELECT json_agg(json_build_object('name', o.name, 'slug', o.slug, 'd', round(ST_Distance(o.location::geography, l.location::geography))))
          FROM listings o WHERE o.city_id = l.city_id AND o.id <> l.id AND ST_DWithin(o.location::geography, l.location::geography, 150) AND similarity(o.name, l.name) > 0.4), '[]') AS duplicates
      FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug} JOIN categories c ON c.id = l.category_id
      LEFT JOIN neighbourhoods n ON n.id = l.neighbourhood_id
      WHERE l.status = 'pending_review' ORDER BY l.created_at`),
    rows<{ id: string; listingId: string; name: string; slug: string; changes: Record<string, unknown>; createdAt: Date }>(sql`
      SELECT r.id, r.listing_id AS "listingId", l.name, l.slug, r.changes, r.created_at AS "createdAt"
      FROM listing_revisions r JOIN listings l ON l.id = r.listing_id JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
      WHERE r.status = 'pending' ORDER BY r.created_at`),
    rows<{ id: string; method: string; status: string; name: string; slug: string; phone: string | null; evidencePath: string | null; personId: string; createdAt: Date }>(sql`
      SELECT k.id, k.method, k.status, l.name, l.slug, l.phone, k.evidence_path AS "evidencePath", k.person_id AS "personId", k.created_at AS "createdAt"
      FROM claims k JOIN listings l ON l.id = k.listing_id JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
      WHERE k.status = 'pending_review' ORDER BY k.created_at`),
  ]);
  return { pending, revisions, claims };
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

export async function adminCategories(citySlug: string) {
  await assertAdmin();
  return rows<{ id: string; key: string; enabled: boolean; count: number; intro: string | null }>(sql`
    SELECT c.id, c.key, cc.enabled,
      (SELECT count(*)::int FROM listings l WHERE l.city_id = ci.id AND l.category_id = c.id AND l.status IN ('seeded','live')) AS count,
      (SELECT pi.intro->>'en' FROM page_intros pi WHERE pi.city_id = ci.id AND pi.category_id = c.id AND pi.neighbourhood_id IS NULL) AS intro
    FROM categories c JOIN city_categories cc ON cc.category_id = c.id JOIN cities ci ON ci.id = cc.city_id AND ci.slug = ${citySlug}
    ORDER BY c.sort`);
}

export async function adminNeighbourhoods(citySlug: string) {
  await assertAdmin();
  return rows<{ id: string; slug: string; name: string; district: string | null; intro: string | null; geomSource: string; count: number; areaKm2: number }>(sql`
    SELECT n.id, n.slug, n.name->>'en' AS name, d.name->>'en' AS district, n.intro->>'en' AS intro, n.geom_source AS "geomSource",
      (SELECT count(*)::int FROM listings l WHERE l.neighbourhood_id = n.id AND l.status IN ('seeded','live')) AS count,
      round((ST_Area(n.geom::geography) / 1e6)::numeric, 2)::float AS "areaKm2"
    FROM neighbourhoods n JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug} LEFT JOIN districts d ON d.id = n.district_id
    ORDER BY d.name->>'en' NULLS LAST, n.name->>'en'`);
}

export async function adminVideos(citySlug: string) {
  await assertAdmin();
  return rows<{ id: string; slug: string; youtubeId: string; title: string; durationS: number; isShort: boolean; hidden: boolean; notShort: boolean; publishedAt: Date; tags: { id: string; listing: string | null; neighbourhood: string | null; startS: number | null }[] }>(sql`
    SELECT v.id, v.slug, v.youtube_id AS "youtubeId", v.title, v.duration_s AS "durationS", v.is_short AS "isShort", v.hidden, v.not_short AS "notShort", v.published_at AS "publishedAt",
      coalesce((SELECT json_agg(json_build_object('id', t.id, 'listing', l.name, 'neighbourhood', n.name->>'en', 'startS', t.start_s) ORDER BY t.start_s NULLS LAST)
        FROM video_tags t LEFT JOIN listings l ON l.id = t.listing_id LEFT JOIN neighbourhoods n ON n.id = t.neighbourhood_id WHERE t.video_id = v.id), '[]') AS tags
    FROM videos v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug} ORDER BY v.published_at DESC LIMIT 200`);
}

export async function adminVotes(citySlug: string) {
  await assertAdmin();
  const [flags, recent] = await Promise.all([
    rows<{ id: string; targetType: string; targetId: string; kind: string; details: Record<string, unknown>; createdAt: Date; name: string | null }>(sql`
      SELECT f.id, f.target_type AS "targetType", f.target_id AS "targetId", f.kind, f.details, f.created_at AS "createdAt",
        coalesce(l.name, n.name->>'en') AS name
      FROM fraud_flags f JOIN cities ci ON ci.id = f.city_id AND ci.slug = ${citySlug}
      LEFT JOIN listings l ON f.target_type = 'listing' AND l.id = f.target_id
      LEFT JOIN neighbourhoods n ON f.target_type = 'neighbourhood' AND n.id = f.target_id
      WHERE f.status = 'open' ORDER BY f.created_at DESC`),
    rows<{ name: string; targetType: string; targetId: string; up: number; down: number }>(sql`
      SELECT coalesce(l.name, n.name->>'en') AS name, CASE WHEN v.listing_id IS NULL THEN 'neighbourhood' ELSE 'listing' END AS "targetType",
        coalesce(v.listing_id, v.neighbourhood_id) AS "targetId",
        count(*) FILTER (WHERE v.value = 1)::int AS up, count(*) FILTER (WHERE v.value = -1)::int AS down
      FROM votes v JOIN cities ci ON ci.id = v.city_id AND ci.slug = ${citySlug}
      LEFT JOIN listings l ON l.id = v.listing_id LEFT JOIN neighbourhoods n ON n.id = v.neighbourhood_id
      WHERE v.removed_at IS NULL AND v.cast_at > now() - interval '24 hours'
      GROUP BY 1, 2, 3 ORDER BY count(*) DESC LIMIT 30`),
  ]);
  return { flags, recent };
}

export async function adminPayments(citySlug: string) {
  await assertAdmin();
  const [list, events] = await Promise.all([
    rows<{ id: string; name: string; orderId: string; amount: number; status: string; periodEnd: Date | null; createdAt: Date }>(sql`
      SELECT p.id, l.name, p.paypro_order_id AS "orderId", p.amount_kzt AS amount, p.status, p.period_end AS "periodEnd", p.created_at AS "createdAt"
      FROM payments p JOIN listings l ON l.id = p.listing_id JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug}
      ORDER BY p.created_at DESC LIMIT 100`),
    rows<{ id: string; ipnType: string; signatureOk: boolean; processedAt: Date | null; error: string | null; createdAt: Date }>(sql`
      SELECT id, ipn_type AS "ipnType", signature_ok AS "signatureOk", processed_at AS "processedAt", error, created_at AS "createdAt"
      FROM payment_events ORDER BY created_at DESC LIMIT 50`),
  ]);
  return { list, events };
}

export async function adminSeedRuns(citySlug: string) {
  await assertAdmin();
  return rows<{ id: string; status: string; categories: string[]; stats: Record<string, number>; createdAt: Date; error: string | null; candidates: { id: string; name: string; categoryKey: string; decision: string; reason: string; excluded: boolean; nameSimilarity: number | null; distanceM: number | null; address: string }[] }>(sql`
    SELECT s.id, s.status, s.categories, s.stats, s.created_at AS "createdAt", s.error,
      coalesce((SELECT json_agg(json_build_object('id', c.id, 'name', c.name, 'categoryKey', c.category_key, 'decision', c.decision, 'reason', c.reason, 'excluded', c.excluded,
        'nameSimilarity', c.name_similarity, 'distanceM', c.distance_m, 'address', c.address) ORDER BY c.decision, c.name)
        FROM seed_candidates c WHERE c.run_id = s.id), '[]') AS candidates
    FROM seed_runs s JOIN cities ci ON ci.id = s.city_id AND ci.slug = ${citySlug} ORDER BY s.created_at DESC LIMIT 10`);
}

export async function adminMessages(citySlug: string) {
  await assertAdmin();
  return (await getPiiDb().execute(sql`
    SELECT id, kind, name, email, company, message, handled_at AS "handledAt", created_at AS "createdAt"
    FROM pii.contact_messages WHERE city_slug = ${citySlug} ORDER BY created_at DESC LIMIT 100`)) as unknown as {
    id: string; kind: string; name: string; email: string; company: string | null; message: string; handledAt: Date | null; createdAt: Date;
  }[];
}

export async function adminAudit(citySlug: string) {
  await assertAdmin();
  return rows<{ id: string; action: string; entityType: string; entityId: string | null; actorId: string | null; createdAt: Date; after: unknown }>(sql`
    SELECT a.id, a.action, a.entity_type AS "entityType", a.entity_id AS "entityId", a.actor_id AS "actorId", a.created_at AS "createdAt", a.after
    FROM audit_log a LEFT JOIN cities ci ON ci.id = a.city_id
    WHERE ci.slug = ${citySlug} OR a.city_id IS NULL ORDER BY a.created_at DESC LIMIT 200`);
}

export async function neighbourhoodOptions(citySlug: string) {
  return rows<{ id: string; name: string }>(sql`SELECT n.id, n.name->>'en' AS name FROM neighbourhoods n JOIN cities ci ON ci.id = n.city_id AND ci.slug = ${citySlug} ORDER BY 2`);
}
