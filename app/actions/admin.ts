"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidateTag } from "next/cache";
import { after } from "next/server";
import { getDb, getPiiDb } from "@/db/client";
import { contactMessages } from "@/db/schema/pii";
import { listingOwners, listingRevisions, listings, videos } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { audit } from "@/lib/admin/audit";
import { adminSession } from "@/lib/auth/guards";
import { ensurePerson } from "@/lib/auth/people";
import { tags } from "@/lib/cache-tags";
import { requestCity, siteUrl } from "@/lib/city/request";
import { isValidEmail } from "@/lib/content/disposable";
import { syncYoutube } from "@/lib/cron/youtube";
import { cityId } from "@/lib/data/city";
import { getEmailProvider } from "@/lib/email";
import { reviewOutcomeEmail } from "@/lib/email/templates";
import { ownerEmails } from "@/lib/listings/owners";
import { applyRevision } from "@/lib/listings/revisions";
import { pingIndexNow, productionUrls } from "@/lib/seo/indexnow";

// ─── Helpers ────────────────────────────────────────────────────────────

async function requireAdmin() {
  const s = await adminSession();
  if (!s) throw new Error("Not an admin");
  const city = await requestCity();
  return { s, city, cid: await cityId(city.slug) };
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Tell Bing & co. (IndexNow) that a listing page changed, after the response is sent. */
function announce(city: Awaited<ReturnType<typeof requestCity>>, slug: string) {
  after(async () => {
    const r = await pingIndexNow(city, productionUrls(city, `/p/${slug}`));
    if (!r.ok && r.status) console.warn("[indexnow]", r.status);
  });
}

function invalidate(citySlug: string) {
  for (const tag of [tags.listings(citySlug), tags.neighbourhoods(citySlug), tags.videos(citySlug), tags.categories(citySlug)]) revalidateTag(tag, "max");
  refresh();
}

// ─── Review queue ───────────────────────────────────────────────────────

export async function reviewListingAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const decision = str(form, "decision") as "approve" | "reject";
  const reason = str(form, "reason") || null;
  const [l] = await getDb().select().from(listings).where(and(eq(listings.id, id), eq(listings.cityId, cid))).limit(1);
  if (!l) return;
  if (decision === "approve") {
    await getDb().update(listings).set({ status: "live", publishedAt: l.publishedAt ?? new Date(), rejectionReason: null }).where(eq(listings.id, id));
  } else {
    await getDb().update(listings).set({ status: "rejected", rejectionReason: reason }).where(eq(listings.id, id));
  }
  await audit({ cityId: cid, actorId: s.person.id, action: `listing.${decision}`, entityType: "listing", entityId: id, before: { status: l.status }, after: { reason } });
  const url = await siteUrl(city, decision === "approve" ? `/p/${l.slug}` : "/dashboard");
  for (const to of await ownerEmails(id)) await getEmailProvider().send(reviewOutcomeEmail(city, to, l.name, decision === "approve" ? "approved" : "rejected", url, reason));
  if (decision === "approve") announce(city, l.slug);
  invalidate(city.slug);
}

export async function reviewRevisionAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const decision = str(form, "decision");
  const reason = str(form, "reason") || null;
  const [rev] = await getDb().select().from(listingRevisions).where(eq(listingRevisions.id, id)).limit(1);
  if (!rev) return;
  const [l] = await getDb().select({ name: listings.name, slug: listings.slug }).from(listings).where(eq(listings.id, rev.listingId)).limit(1);
  if (decision === "approve") await applyRevision(id, s.person.id, city.defaultLocale);
  else await getDb().update(listingRevisions).set({ status: "rejected", reason, reviewedBy: s.person.id, reviewedAt: new Date() }).where(eq(listingRevisions.id, id));
  await audit({ cityId: cid, actorId: s.person.id, action: `revision.${decision}`, entityType: "listing", entityId: rev.listingId, after: { revisionId: id, reason } });
  if (l) {
    const url = await siteUrl(city, decision === "approve" ? `/p/${l.slug}` : "/dashboard");
    for (const to of await ownerEmails(rev.listingId)) await getEmailProvider().send(reviewOutcomeEmail(city, to, l.name, decision === "approve" ? "approved" : "changes_requested", url, reason));
    if (decision === "approve") announce(city, l.slug);
  }
  invalidate(city.slug);
}

// ─── Listings ───────────────────────────────────────────────────────────

export async function updateListingAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const [before] = await getDb().select().from(listings).where(and(eq(listings.id, id), eq(listings.cityId, cid))).limit(1);
  if (!before) return;
  const status = str(form, "status") as typeof before.status;
  const lat = Number(str(form, "lat"));
  const lng = Number(str(form, "lng"));
  const nb = str(form, "neighbourhoodId");
  const set: Partial<typeof listings.$inferInsert> = {
    name: str(form, "name") || before.name,
    address: str(form, "address") || before.address,
    status: ["seeded", "pending_review", "live", "rejected", "suspended"].includes(status) ? status : before.status,
  };
  const cat = str(form, "categoryKey");
  if (cat) {
    const [c] = (await getDb().execute(sql`SELECT id FROM categories WHERE key = ${cat}`)) as unknown as { id: string }[];
    if (c) set.categoryId = c.id;
  }
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat && lng && (lat !== 0 || lng !== 0)) set.location = `SRID=4326;POINT(${lng} ${lat})`;
  await getDb().update(listings).set(set).where(eq(listings.id, id));
  // Manual neighbourhood: after the location trigger ran, so it sticks (flag 'manual' is skipped by reassignment).
  if (nb === "auto") await getDb().execute(sql`UPDATE listings SET neighbourhood_flag = NULL, location = location WHERE id = ${id}`);
  else if (nb) await getDb().update(listings).set({ neighbourhoodId: nb, neighbourhoodFlag: "manual" }).where(eq(listings.id, id));
  // Claims are checked by hand: an owner email here gives that person the listing (they sign in by email link).
  const ownerEmail = str(form, "ownerEmail").toLowerCase();
  if (ownerEmail && isValidEmail(ownerEmail)) {
    const person = await ensurePerson(ownerEmail, "owner");
    await getDb().insert(listingOwners).values({ listingId: id, personId: person.id }).onConflictDoNothing();
    await getDb().update(listings).set({ claimed: true }).where(eq(listings.id, id));
  }
  await audit({ cityId: cid, actorId: s.person.id, action: "listing.update", entityType: "listing", entityId: id, before, after: { ...set, ownerEmail: ownerEmail || undefined } });
  if ((set.status ?? before.status) === "live" || before.status === "live") announce(city, before.slug);
  invalidate(city.slug);
}

// ─── Videos ─────────────────────────────────────────────────────────────

export async function updateVideoAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  await getDb()
    .update(videos)
    .set({ hidden: form.get("hidden") === "on", notShort: form.get("notShort") === "on" })
    .where(and(eq(videos.id, id), eq(videos.cityId, cid)));
  await audit({ cityId: cid, actorId: s.person.id, action: "video.update", entityType: "video", entityId: id, after: { hidden: form.get("hidden"), notShort: form.get("notShort") } });
  invalidate(city.slug);
}

// ─── Messages ───────────────────────────────────────────────────────────

export async function markMessageHandledAction(form: FormData) {
  await requireAdmin();
  await getPiiDb().update(contactMessages).set({ handledAt: new Date() }).where(eq(contactMessages.id, str(form, "id")));
  refresh();
}

// ─── Videos: sync now ───────────────────────────────────────────────────

/** Same job as the daily cron, on demand. */
export async function syncVideosNowAction(): Promise<ActionResult<{ message: string }>> {
  const { s, city, cid } = await requireAdmin();
  if (!process.env.YOUTUBE_API_KEY) return { ok: false, error: "YOUTUBE_API_KEY is not set" };
  try {
    const r = await syncYoutube(city);
    await audit({ cityId: cid, actorId: s.person.id, action: "videos.sync", entityType: "city", entityId: cid, after: r });
    invalidate(city.slug);
    return { ok: true, message: r.skipped ?? `${r.seen} videos checked: ${r.inserted} new, ${r.updated} updated` };
  } catch (e) {
    return { ok: false, error: (e as Error).message.slice(0, 200) };
  }
}
