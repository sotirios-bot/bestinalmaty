import "server-only";
import { sql } from "drizzle-orm";
import { getDb, getPiiDb } from "@/db/client";

/** Daily housekeeping: expired sessions and codes, old rate-limit windows, abandoned wizard drafts. */
export async function prune() {
  const pii = getPiiDb();
  const db = getDb();
  const s = (await pii.execute(sql`DELETE FROM pii.sessions WHERE expires_at < now() RETURNING 1`)) as unknown as unknown[];
  const c = (await pii.execute(sql`DELETE FROM pii.verification_codes WHERE expires_at < now() - interval '1 day' RETURNING 1`)) as unknown as unknown[];
  const r = (await db.execute(sql`DELETE FROM rate_limits WHERE window_start < now() - interval '2 days' RETURNING 1`)) as unknown as unknown[];
  const w = (await db.execute(sql`DELETE FROM wizard_drafts WHERE updated_at < now() - interval '60 days' RETURNING 1`)) as unknown as unknown[];
  return { sessions: s.length, codes: c.length, rateLimits: r.length, drafts: w.length };
}
