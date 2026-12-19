import "server-only";
import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { verificationCodes } from "@/db/schema/pii";
import { hmac, safeEqual, sixDigitCode } from "@/lib/security/crypto";

export type CodePurpose = (typeof verificationCodes.$inferSelect)["purpose"];

export const CODE_TTL_MINUTES = 10;
export const CODE_MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 45;

const hashCode = (target: string, purpose: string, code: string) => hmac(`${purpose}:${target.toLowerCase()}:${code}`);

export type IssueResult = { ok: true; code: string } | { ok: false; reason: "cooldown" };

/** Creates a code. The caller sends it; only its keyed hash is stored. */
export async function issueCode(target: string, purpose: CodePurpose): Promise<IssueResult> {
  const db = getPiiDb();
  const [recent] = await db
    .select({ createdAt: verificationCodes.createdAt })
    .from(verificationCodes)
    .where(and(eq(verificationCodes.target, target), eq(verificationCodes.purpose, purpose)))
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);
  if (recent && Date.now() - recent.createdAt.getTime() < RESEND_COOLDOWN_SECONDS * 1000) {
    return { ok: false, reason: "cooldown" };
  }
  const code = sixDigitCode();
  await db.insert(verificationCodes).values({
    target,
    purpose,
    codeHash: hashCode(target, purpose, code),
    expiresAt: new Date(Date.now() + CODE_TTL_MINUTES * 60_000),
  });
  return { ok: true, code };
}

export type VerifyResult = { ok: true } | { ok: false; reason: "invalid" | "expired" | "too_many_attempts" };

/** Checks the latest unconsumed code for target+purpose; consumes it on success. */
export async function verifyCode(target: string, purpose: CodePurpose, code: string): Promise<VerifyResult> {
  const db = getPiiDb();
  const [row] = await db
    .select()
    .from(verificationCodes)
    .where(and(eq(verificationCodes.target, target), eq(verificationCodes.purpose, purpose), isNull(verificationCodes.consumedAt)))
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);
  if (!row) return { ok: false, reason: "invalid" };
  if (row.expiresAt.getTime() < Date.now()) return { ok: false, reason: "expired" };
  if (row.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, reason: "too_many_attempts" };

  const clean = code.replace(/\s/g, "");
  if (!safeEqual(row.codeHash, hashCode(target, purpose, clean))) {
    await db
      .update(verificationCodes)
      .set({ attempts: sql`${verificationCodes.attempts} + 1` })
      .where(eq(verificationCodes.id, row.id));
    return { ok: false, reason: row.attempts + 1 >= CODE_MAX_ATTEMPTS ? "too_many_attempts" : "invalid" };
  }
  const consumed = await db
    .update(verificationCodes)
    .set({ consumedAt: new Date() })
    .where(and(eq(verificationCodes.id, row.id), isNull(verificationCodes.consumedAt), gt(verificationCodes.expiresAt, new Date())))
    .returning({ id: verificationCodes.id });
  return consumed.length ? { ok: true } : { ok: false, reason: "expired" };
}

/** Removes codes older than a day (cron). */
export async function pruneCodes() {
  await getPiiDb().delete(verificationCodes).where(sql`${verificationCodes.createdAt} < now() - interval '1 day'`);
}
