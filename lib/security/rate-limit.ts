import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";

export interface Limit {
  /** e.g. "contact:<ip hash>" — must not contain raw personal data. */
  key: string;
  max: number;
  windowSeconds: number;
}

/**
 * Fixed-window counter in Postgres (no extra service). Returns true when the
 * action is allowed and counts it. Old windows are pruned by the daily cron.
 */
export async function hit(limit: Limit): Promise<boolean> {
  const windowStart = new Date(Math.floor(Date.now() / 1000 / limit.windowSeconds) * limit.windowSeconds * 1000);
  const rows = await getDb().execute<{ count: number }>(sql`
    INSERT INTO rate_limits (key, window_start, count) VALUES (${limit.key}, ${windowStart.toISOString()}, 1)
    ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
    RETURNING count`);
  return Number(rows[0]?.count ?? 0) <= limit.max;
}

/** All limits must pass. Every limit is counted even if an earlier one fails. */
export async function hitAll(limits: Limit[]): Promise<boolean> {
  const results = await Promise.all(limits.map(hit));
  return results.every(Boolean);
}

export async function pruneRateLimits(olderThanHours = 48) {
  await getDb().execute(sql`DELETE FROM rate_limits WHERE window_start < now() - make_interval(hours => ${olderThanHours})`);
}
