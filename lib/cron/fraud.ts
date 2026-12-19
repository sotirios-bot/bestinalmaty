import "server-only";
import { inArray, sql } from "drizzle-orm";
import { getDb, getPiiDb } from "@/db/client";
import { people } from "@/db/schema/pii";
import type { CityConfig } from "@/config/cities";
import { cityId } from "@/lib/data/city";

export const SPIKE_MIN_VOTES = 15;
export const SPIKE_BASELINE_FACTOR = 5;
export const YOUNG_ACCOUNT_HOURS = 48;
export const IP_CLUSTER_MIN = 8;

/**
 * Spike rule: in the last 24 h, votes on one target from accounts younger than
 * 48 h exceed SPIKE_MIN_VOTES and SPIKE_BASELINE_FACTOR × the target's average
 * daily votes over the previous 28 days.
 */
export function isSpike(youngVotes24h: number, baselinePerDay: number): boolean {
  return youngVotes24h >= SPIKE_MIN_VOTES && youngVotes24h > SPIKE_BASELINE_FACTOR * Math.max(baselinePerDay, 1);
}

/** Hourly: writes fraud_flags for admins to review. Never removes votes by itself. */
export async function scanFraud(city: CityConfig, now = new Date()) {
  const db = getDb();
  const cid = await cityId(city.slug);
  const recent = (await db.execute(sql`
    SELECT CASE WHEN listing_id IS NULL THEN 'neighbourhood' ELSE 'listing' END AS "targetType",
      coalesce(listing_id, neighbourhood_id) AS "targetId", array_agg(DISTINCT voter_id) AS voters, count(*)::int AS n
    FROM votes WHERE city_id = ${cid} AND removed_at IS NULL AND cast_at > ${now.toISOString()}::timestamptz - interval '24 hours'
    GROUP BY 1, 2 HAVING count(*) >= ${SPIKE_MIN_VOTES}`)) as unknown as { targetType: "listing" | "neighbourhood"; targetId: string; voters: string[]; n: number }[];

  let flagged = 0;
  const youngSince = new Date(now.getTime() - YOUNG_ACCOUNT_HOURS * 3600_000);
  for (const r of recent) {
    const young = r.voters.length
      ? (await getPiiDb().select({ id: people.id, createdAt: people.createdAt }).from(people).where(inArray(people.id, r.voters))).filter((p) => p.createdAt > youngSince).length
      : 0;
    const [b] = (await db.execute(sql`
      SELECT count(*)::float / 28 AS per_day FROM votes
      WHERE coalesce(listing_id, neighbourhood_id) = ${r.targetId} AND removed_at IS NULL
        AND cast_at BETWEEN ${now.toISOString()}::timestamptz - interval '29 days' AND ${now.toISOString()}::timestamptz - interval '24 hours'`)) as unknown as { per_day: number }[];
    if (isSpike(young, b?.per_day ?? 0)) flagged += await flag(cid, r.targetType, r.targetId, "spike", { youngVotes24h: young, votes24h: r.n, baselinePerDay: b?.per_day ?? 0 });
  }

  const clusters = (await db.execute(sql`
    SELECT CASE WHEN listing_id IS NULL THEN 'neighbourhood' ELSE 'listing' END AS "targetType",
      coalesce(listing_id, neighbourhood_id) AS "targetId", ip_hash AS "ipHash", count(DISTINCT voter_id)::int AS voters
    FROM votes WHERE city_id = ${cid} AND removed_at IS NULL AND ip_hash IS NOT NULL AND cast_at > ${now.toISOString()}::timestamptz - interval '24 hours'
    GROUP BY 1, 2, 3 HAVING count(DISTINCT voter_id) >= ${IP_CLUSTER_MIN}`)) as unknown as { targetType: "listing" | "neighbourhood"; targetId: string; ipHash: string; voters: number }[];
  for (const c of clusters) flagged += await flag(cid, c.targetType, c.targetId, "ip_cluster", { voters: c.voters, ipHashPrefix: c.ipHash.slice(0, 8) });
  return { targetsChecked: recent.length, clusters: clusters.length, flagged };
}

/** One open flag per target and kind. */
async function flag(cid: string, targetType: string, targetId: string, kind: "spike" | "ip_cluster", details: Record<string, unknown>): Promise<number> {
  const res = (await getDb().execute(sql`
    INSERT INTO fraud_flags (id, city_id, target_type, target_id, kind, details)
    SELECT gen_random_uuid(), ${cid}, ${targetType}, ${targetId}, ${kind}, ${JSON.stringify(details)}::jsonb
    WHERE NOT EXISTS (SELECT 1 FROM fraud_flags WHERE target_id = ${targetId} AND kind = ${kind} AND status = 'open')
    RETURNING 1`)) as unknown as unknown[];
  return res.length;
}
