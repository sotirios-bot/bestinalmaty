import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { auditLog, claims, listingOwners, listings } from "@/db/schema/public";

/** The email's domain must be the listing website's domain (or a subdomain of it). */
export function emailMatchesWebsite(email: string, website: string | null): boolean {
  if (!website) return false;
  try {
    const host = new URL(website).hostname.toLowerCase().replace(/^www\./, "");
    const domain = email.split("@")[1]?.toLowerCase();
    return !!domain && (domain === host || domain.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

/** Approving a claim: the person becomes an owner and the listing is marked claimed. */
export async function approveClaim(claimId: string, actorId: string | null) {
  const db = getDb();
  await db.transaction(async (tx) => {
    const [c] = await tx.update(claims).set({ status: "approved", reviewedBy: actorId, reviewedAt: new Date() }).where(eq(claims.id, claimId)).returning();
    if (!c) return;
    await tx.update(listings).set({ claimed: true }).where(eq(listings.id, c.listingId));
    await tx.insert(listingOwners).values({ listingId: c.listingId, personId: c.personId }).onConflictDoNothing();
    // Other open claims for the same listing are closed.
    await tx.execute(sql`UPDATE claims SET status = 'rejected', reason = 'Another claim was approved', reviewed_at = now()
      WHERE listing_id = ${c.listingId} AND id <> ${c.id} AND status IN ('pending_verification','pending_review')`);
    await tx.insert(auditLog).values({ actorId, action: "claim.approve", entityType: "claim", entityId: c.id, after: { listingId: c.listingId, method: c.method } });
  });
}

export async function openClaimFor(listingId: string, personId: string) {
  const [c] = await getDb()
    .select()
    .from(claims)
    .where(and(eq(claims.listingId, listingId), eq(claims.personId, personId), sql`${claims.status} IN ('pending_verification','pending_review')`))
    .limit(1);
  return c;
}
