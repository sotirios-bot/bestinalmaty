import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import type { VoteTargetType } from "@/db/schema/public";
import { monthKey } from "@/lib/time";

export interface VoteTarget {
  type: VoteTargetType;
  id: string;
}

export interface TallySnapshot {
  up: number;
  down: number;
  score: number | null;
  monthUp: number;
  monthDown: number;
  monthScore: number | null;
  /** The voter's current vote after the change: 1, -1 or 0 (none). */
  mine: 1 | -1 | 0;
}

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

const targetCol = (t: VoteTargetType) => (t === "listing" ? sql.raw("listing_id") : sql.raw("neighbourhood_id"));

/** Recomputes tallies for a target from the votes table (always correct, cheap with the indexes). */
export async function recomputeTallies(tx: Tx | ReturnType<typeof getDb>, target: VoteTarget, months: string[]) {
  const col = targetCol(target.type);
  await tx.execute(sql`
    INSERT INTO vote_tallies (target_type, target_id, up, down, score, updated_at)
    SELECT ${target.type}, ${target.id}::uuid, s.up, s.down, wilson_score(s.up, s.down), now()
    FROM (SELECT count(*) FILTER (WHERE value = 1)::int AS up, count(*) FILTER (WHERE value = -1)::int AS down
          FROM votes WHERE ${col} = ${target.id} AND removed_at IS NULL) s
    ON CONFLICT (target_type, target_id) DO UPDATE
      SET up = excluded.up, down = excluded.down, score = excluded.score, updated_at = now()`);
  for (const m of new Set(months)) {
    await tx.execute(sql`
      INSERT INTO vote_tallies_monthly (target_type, target_id, month_key, up, down, score, updated_at)
      SELECT ${target.type}, ${target.id}::uuid, ${m}, s.up, s.down, wilson_score(s.up, s.down), now()
      FROM (SELECT count(*) FILTER (WHERE value = 1)::int AS up, count(*) FILTER (WHERE value = -1)::int AS down
            FROM votes WHERE ${col} = ${target.id} AND removed_at IS NULL AND month_key = ${m}) s
      ON CONFLICT (target_type, target_id, month_key) DO UPDATE
        SET up = excluded.up, down = excluded.down, score = excluded.score, updated_at = now()`);
  }
}

/**
 * Casts, changes or retracts a vote. value 0 (or repeating the same value
 * with `toggle`) retracts. A changed vote moves to the current month.
 */
export async function castVote(input: {
  cityId: string;
  timezone: string;
  voterId: string;
  target: VoteTarget;
  value: 1 | -1 | 0;
  toggle?: boolean;
  ipHash?: string | null;
  now?: Date;
}): Promise<TallySnapshot> {
  const now = input.now ?? new Date();
  const month = monthKey(now, input.timezone);
  const col = targetCol(input.target.type);
  return getDb().transaction(async (tx) => {
    // Lock the target row so concurrent votes on it serialise their tallies.
    const table = input.target.type === "listing" ? sql.raw("listings") : sql.raw("neighbourhoods");
    const exists = (await tx.execute(sql`SELECT 1 FROM ${table} WHERE id = ${input.target.id} AND city_id = ${input.cityId} FOR UPDATE`)) as unknown[];
    if (!exists.length) throw new Error("Vote target not found");

    const [existing] = (await tx.execute(sql`
      SELECT id, value, month_key AS "monthKey" FROM votes
      WHERE voter_id = ${input.voterId} AND ${col} = ${input.target.id} AND removed_at IS NULL
      FOR UPDATE`)) as unknown as { id: string; value: number; monthKey: string }[];

    let value = input.value;
    if (existing && input.toggle && existing.value === value) value = 0;

    const months = [month];
    if (existing) months.push(existing.monthKey);

    if (value === 0) {
      if (existing) await tx.execute(sql`DELETE FROM votes WHERE id = ${existing.id}`);
    } else if (existing) {
      if (existing.value !== value) {
        await tx.execute(sql`UPDATE votes SET value = ${value}, cast_at = ${now.toISOString()}, month_key = ${month}, ip_hash = ${input.ipHash ?? null}
          WHERE id = ${existing.id}`);
      }
    } else {
      await tx.execute(sql`
        INSERT INTO votes (id, city_id, voter_id, ${col}, value, cast_at, month_key, ip_hash)
        VALUES (gen_random_uuid(), ${input.cityId}, ${input.voterId}, ${input.target.id}, ${value}, ${now.toISOString()}, ${month}, ${input.ipHash ?? null})`);
    }

    await recomputeTallies(tx, input.target, months);
    const [t] = (await tx.execute(sql`
      SELECT coalesce(t.up,0) AS up, coalesce(t.down,0) AS down, t.score,
        coalesce(m.up,0) AS "monthUp", coalesce(m.down,0) AS "monthDown", m.score AS "monthScore"
      FROM (SELECT 1) x
      LEFT JOIN vote_tallies t ON t.target_type = ${input.target.type} AND t.target_id = ${input.target.id}
      LEFT JOIN vote_tallies_monthly m ON m.target_type = ${input.target.type} AND m.target_id = ${input.target.id} AND m.month_key = ${month}`)) as unknown as Omit<TallySnapshot, "mine">[];
    return { ...t, mine: value };
  });
}

/** The voter's current votes on a set of targets: id → 1 | -1. */
export async function myVotes(voterId: string, type: VoteTargetType, ids: string[]): Promise<Record<string, 1 | -1>> {
  if (!ids.length) return {};
  const col = targetCol(type);
  const res = (await getDb().execute(sql`
    SELECT ${col} AS id, value FROM votes
    WHERE voter_id = ${voterId} AND removed_at IS NULL AND ${col} IN (${sql.join(ids.map((i) => sql`${i}::uuid`), sql`, `)})`)) as unknown as { id: string; value: 1 | -1 }[];
  return Object.fromEntries(res.map((r) => [r.id, r.value]));
}

/** Admin: soft-removes votes and recomputes every affected tally. Returns the count removed. */
export async function removeVotes(where: { voterId?: string; voteIds?: string[]; target?: VoteTarget; since?: Date }, reason: string): Promise<number> {
  return getDb().transaction(async (tx) => {
    const conds = [sql`removed_at IS NULL`];
    if (where.voterId) conds.push(sql`voter_id = ${where.voterId}`);
    if (where.voteIds?.length) conds.push(sql`id IN (${sql.join(where.voteIds.map((i) => sql`${i}::uuid`), sql`, `)})`);
    if (where.target) conds.push(sql`${targetCol(where.target.type)} = ${where.target.id}`);
    if (where.since) conds.push(sql`cast_at >= ${where.since.toISOString()}`);
    if (conds.length === 1) throw new Error("Refusing to remove every vote");
    const removed = (await tx.execute(sql`
      UPDATE votes SET removed_at = now(), removed_reason = ${reason}
      WHERE ${sql.join(conds, sql` AND `)}
      RETURNING listing_id AS "listingId", neighbourhood_id AS "neighbourhoodId", month_key AS "monthKey"`)) as unknown as {
      listingId: string | null;
      neighbourhoodId: string | null;
      monthKey: string;
    }[];
    const byTarget = new Map<string, { target: VoteTarget; months: string[] }>();
    for (const r of removed) {
      const target: VoteTarget = r.listingId ? { type: "listing", id: r.listingId } : { type: "neighbourhood", id: r.neighbourhoodId! };
      const key = `${target.type}:${target.id}`;
      if (!byTarget.has(key)) byTarget.set(key, { target, months: [] });
      byTarget.get(key)!.months.push(r.monthKey);
    }
    for (const { target, months } of byTarget.values()) await recomputeTallies(tx, target, months);
    return removed.length;
  });
}
