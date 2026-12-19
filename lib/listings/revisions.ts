import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { listingFaqs, listingHours, listingProfiles, listingRevisions, listings } from "@/db/schema/public";
import type { ListingEdit } from "@/app/actions/listing";

/** Applies an approved owner revision to the listing and its profile. */
export async function applyRevision(revisionId: string, reviewerId: string, locale: string) {
  const db = getDb();
  await db.transaction(async (tx) => {
    const [rev] = await tx.select().from(listingRevisions).where(eq(listingRevisions.id, revisionId)).for("update");
    if (!rev || rev.status !== "pending") return;
    const c = rev.changes as ListingEdit;
    const base: Record<string, unknown> = {};
    if (c.shortDescription !== undefined) base.shortDescription = sql`short_description || ${JSON.stringify({ [locale]: c.shortDescription })}::jsonb`;
    if (c.phone !== undefined) base.phone = c.phone || null;
    if (c.website !== undefined) base.website = c.website || null;
    if (c.priceLevel !== undefined) base.priceLevel = c.priceLevel;
    if (Object.keys(base).length) await tx.update(listings).set(base).where(eq(listings.id, rev.listingId));
    if (c.hours) {
      await tx.delete(listingHours).where(eq(listingHours.listingId, rev.listingId));
      if (c.hours.length) await tx.insert(listingHours).values(c.hours.map((h) => ({ listingId: rev.listingId, ...h })));
    }
    const profile: Record<string, unknown> = {};
    if (c.logoUrl !== undefined) profile.logoUrl = c.logoUrl || null;
    if (c.longDescription !== undefined) profile.longDescription = { [locale]: c.longDescription };
    if (c.whatsapp !== undefined) profile.whatsapp = c.whatsapp || null;
    if (c.socials) profile.socials = c.socials;
    if (c.amenities) profile.amenities = c.amenities;
    if (c.aiProfile) profile.aiProfile = c.aiProfile;
    if (Object.keys(profile).length) {
      await tx.insert(listingProfiles).values({ listingId: rev.listingId, ...profile }).onConflictDoUpdate({ target: listingProfiles.listingId, set: profile });
    }
    if (c.faqs) {
      await tx.delete(listingFaqs).where(eq(listingFaqs.listingId, rev.listingId));
      if (c.faqs.length) await tx.insert(listingFaqs).values(c.faqs.map((f, i) => ({ listingId: rev.listingId, question: { [locale]: f.question }, answer: { [locale]: f.answer }, sort: i })));
    }
    await tx.update(listingRevisions).set({ status: "approved", reviewedBy: reviewerId, reviewedAt: new Date() }).where(eq(listingRevisions.id, revisionId));
  });
}
