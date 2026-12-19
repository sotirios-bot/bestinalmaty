import "server-only";
import { and, eq, gt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { getPiiDb } from "@/db/client";
import { people, sessions } from "@/db/schema/pii";
import { randomToken, sha256 } from "@/lib/security/crypto";
import type { Person } from "./people";

export const SESSION_COOKIE = "bia_session";
/** Non-secret hint readable by scripts, so static pages only ask "who am I?" when someone is signed in. */
export const SIGNED_IN_HINT_COOKIE = "bia_si";
const SESSION_DAYS = 180;
const ADMIN_SESSION_HOURS = 12;

export interface Session {
  id: string;
  person: Person;
}

/** Starts a session and sets the httpOnly cookie. Admin sessions are short-lived. */
export async function createSession(personId: string, opts: { userAgent?: string | null; admin?: boolean } = {}) {
  const token = randomToken();
  const ttlMs = opts.admin ? ADMIN_SESSION_HOURS * 3600_000 : SESSION_DAYS * 86400_000;
  const expiresAt = new Date(Date.now() + ttlMs);
  await getPiiDb().insert(sessions).values({ tokenHash: sha256(token), personId, userAgent: opts.userAgent?.slice(0, 300) ?? null, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  (await cookies()).set(SIGNED_IN_HINT_COOKIE, "1", { sameSite: "lax", path: "/", expires: expiresAt, secure: process.env.NODE_ENV === "production" });
}

/** The signed-in person for this request, or null. Cached per request. */
export const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getPiiDb();
  const [row] = await db
    .select({ id: sessions.id, stale: sql<boolean>`${sessions.lastSeenAt} < now() - interval '1 hour'`, person: people })
    .from(sessions)
    .innerJoin(people, eq(people.id, sessions.personId))
    .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, sql`now()`)))
    .limit(1);
  if (!row || row.person.bannedAt) return null;
  if (row.stale) {
    await db.update(sessions).set({ lastSeenAt: sql`now()` }).where(eq(sessions.id, row.id));
  }
  return { id: row.id, person: row.person };
});

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await getPiiDb().delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
  jar.delete(SESSION_COOKIE);
  jar.delete(SIGNED_IN_HINT_COOKIE);
}
