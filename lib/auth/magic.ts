import "server-only";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { verificationCodes } from "@/db/schema/pii";
import { randomToken, sha256 } from "@/lib/security/crypto";

/** Sign-in links stay valid for 30 minutes and work once. */
export const LINK_TTL_MINUTES = 30;
const RESEND_COOLDOWN_SECONDS = 30;

/** Creates a one-time sign-in token for an email. Only its hash is stored. */
export async function issueLinkToken(email: string): Promise<{ ok: true; token: string } | { ok: false; reason: "cooldown" }> {
  const db = getPiiDb();
  const [recent] = await db
    .select({ createdAt: verificationCodes.createdAt })
    .from(verificationCodes)
    .where(and(eq(verificationCodes.target, email), eq(verificationCodes.purpose, "owner_link")))
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);
  if (recent && Date.now() - recent.createdAt.getTime() < RESEND_COOLDOWN_SECONDS * 1000) return { ok: false, reason: "cooldown" };
  const token = randomToken();
  await db.insert(verificationCodes).values({
    target: email,
    purpose: "owner_link",
    codeHash: sha256(token),
    expiresAt: new Date(Date.now() + LINK_TTL_MINUTES * 60_000),
  });
  return { ok: true, token };
}

/** Uses up a sign-in token. Returns the email it was sent to, or null if it is unknown, used or expired. */
export async function consumeLinkToken(token: string): Promise<string | null> {
  if (!token || token.length > 100) return null;
  const [row] = await getPiiDb()
    .update(verificationCodes)
    .set({ consumedAt: new Date() })
    .where(
      and(
        eq(verificationCodes.codeHash, sha256(token)),
        eq(verificationCodes.purpose, "owner_link"),
        isNull(verificationCodes.consumedAt),
        gt(verificationCodes.expiresAt, new Date()),
      ),
    )
    .returning({ target: verificationCodes.target });
  return row?.target ?? null;
}
