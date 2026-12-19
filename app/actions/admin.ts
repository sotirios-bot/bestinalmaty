"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidateTag } from "next/cache";
import { getDb, getPiiDb } from "@/db/client";
import { contactMessages, people } from "@/db/schema/pii";
import { cityCategories, claims, fraudFlags, listingRevisions, listings, neighbourhoods, pageIntros, seedCandidates, seedRuns, videoTags, videos } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { ownerEmails } from "@/lib/listings/owners";
import { audit } from "@/lib/admin/audit";
import { issueCode, verifyCode } from "@/lib/auth/codes";
import { adminSession } from "@/lib/auth/guards";
import { ensurePerson, findPersonByEmail, isAdminEmail } from "@/lib/auth/people";
import { createSession, getSession, markSecondFactor } from "@/lib/auth/session";
import { generateTotpSecret, otpauthUrl, verifyTotp } from "@/lib/auth/totp";
import { tags } from "@/lib/cache-tags";
import { requestCity, siteUrl } from "@/lib/city/request";
import { cityId } from "@/lib/data/city";
import { rows } from "@/lib/data/sql";
import { getEmailProvider } from "@/lib/email";
import { reviewOutcomeEmail, signInCodeEmail } from "@/lib/email/templates";
import { pingIndexNow } from "@/lib/integrations/indexnow";
import { approveClaim } from "@/lib/listings/claims";
import { applyRevision } from "@/lib/listings/revisions";
import { decrypt, encrypt, ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp, userAgent } from "@/lib/security/request";
import { importSeedRun } from "@/lib/seed/import";
import { syncYoutube } from "@/lib/cron/youtube";
import { removeVotes } from "@/lib/votes/service";

// ─── Sign-in: email code → TOTP ─────────────────────────────────────────

export async function adminStartSignin(email: string): Promise<ActionResult> {
  const city = await requestCity();
  const e = email.trim().toLowerCase();
  if (!(await hitAll([{ key: `admin-signin:${ipHash(await clientIp())}`, max: 10, windowSeconds: 3600 }]))) return { ok: false, error: "rate_limited" };
  // Same answer whether or not the email is an admin, so the allowlist can't be probed.
  if (isAdminEmail(e)) {
    const issued = await issueCode(e, "admin_signin");
    if (issued.ok) await getEmailProvider().send(signInCodeEmail(city, e, issued.code, "admin"));
  }
  return { ok: true };
}

export async function adminVerifyCode(email: string, code: string): Promise<ActionResult<{ needsSetup: boolean; secret?: string; otpauth?: string }>> {
  const city = await requestCity();
  const e = email.trim().toLowerCase();
  if (!(await hitAll([{ key: `admin-verify:${ipHash(await clientIp())}`, max: 20, windowSeconds: 3600 }]))) return { ok: false, error: "rate_limited" };
  if (!isAdminEmail(e)) return { ok: false, error: "code_invalid" };
  const r = await verifyCode(e, "admin_signin", code);
  if (!r.ok) return { ok: false, error: `code_${r.reason}` };
  const person = await ensurePerson(e, "admin");
  if (!person.emailVerifiedAt) await getPiiDb().update(people).set({ emailVerifiedAt: new Date() }).where(eq(people.id, person.id));
  await createSession(person.id, { admin: true, userAgent: await userAgent() });
  if (person.totpSecretEnc) return { ok: true, needsSetup: false };
  const secret = generateTotpSecret();
  // Stored now but only trusted after the first correct code (secondFactorAt stays null until then).
  await getPiiDb().update(people).set({ totpSecretEnc: encrypt(secret) }).where(eq(people.id, person.id));
  return { ok: true, needsSetup: true, secret, otpauth: otpauthUrl(secret, e, city.brandName) };
}

export async function adminVerifyTotp(code: string): Promise<ActionResult> {
  const s = await getSession();
  if (!s || !s.person.roles.includes("admin") || !isAdminEmail(s.person.email) || !s.person.totpSecretEnc) return { ok: false, error: "not_admin" };
  if (!(await hitAll([{ key: `admin-totp:${s.person.id}`, max: 10, windowSeconds: 900 }]))) return { ok: false, error: "rate_limited" };
  if (!verifyTotp(decrypt(s.person.totpSecretEnc), code.replace(/\s/g, ""))) return { ok: false, error: "totp_invalid" };
  await markSecondFactor(s.id);
  await audit({ actorId: s.person.id, action: "admin.signin", entityType: "person", entityId: s.person.id });
  return { ok: true };
}

// ─── Helpers ────────────────────────────────────────────────────────────

async function requireAdmin() {
  const s = await adminSession();
  if (!s) throw new Error("Not an admin");
  const city = await requestCity();
  return { s, city, cid: await cityId(city.slug) };
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function invalidate(citySlug: string) {
  for (const tag of [tags.listings(citySlug), tags.neighbourhoods(citySlug), tags.votes(citySlug), tags.videos(citySlug), tags.categories(citySlug)]) revalidateTag(tag, "max");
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
  if (decision === "approve") await pingIndexNow(city, [`/p/${l.slug}`]);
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
    if (decision === "approve") await pingIndexNow(city, [`/p/${l.slug}`]);
  }
  invalidate(city.slug);
}

export async function reviewClaimAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const decision = str(form, "decision");
  const reason = str(form, "reason") || null;
  if (decision === "approve") await approveClaim(id, s.person.id);
  else {
    await getDb().update(claims).set({ status: "rejected", reason, reviewedBy: s.person.id, reviewedAt: new Date() }).where(eq(claims.id, id));
    await audit({ cityId: cid, actorId: s.person.id, action: "claim.reject", entityType: "claim", entityId: id, after: { reason } });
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
  await audit({ cityId: cid, actorId: s.person.id, action: "listing.update", entityType: "listing", entityId: id, before, after: set });
  invalidate(city.slug);
}

// ─── Categories, intros, neighbourhoods ─────────────────────────────────

export async function toggleCategoryAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const categoryId = str(form, "categoryId");
  const enabled = str(form, "enabled") === "1";
  await getDb().update(cityCategories).set({ enabled }).where(and(eq(cityCategories.cityId, cid), eq(cityCategories.categoryId, categoryId)));
  await audit({ cityId: cid, actorId: s.person.id, action: enabled ? "category.enable" : "category.disable", entityType: "category", entityId: categoryId });
  invalidate(city.slug);
}

export async function savePageIntroAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const categoryId = str(form, "categoryId") || null;
  const neighbourhoodId = str(form, "neighbourhoodId") || null;
  const intro = str(form, "intro").slice(0, 2000);
  await getDb()
    .insert(pageIntros)
    .values({ cityId: cid, categoryId, neighbourhoodId, intro: { [city.defaultLocale]: intro } })
    .onConflictDoUpdate({ target: [pageIntros.cityId, pageIntros.categoryId, pageIntros.neighbourhoodId], set: { intro: { [city.defaultLocale]: intro } } });
  await audit({ cityId: cid, actorId: s.person.id, action: "intro.save", entityType: "page_intro", entityId: `${categoryId}:${neighbourhoodId}`, after: { intro } });
  invalidate(city.slug);
}

export async function saveNeighbourhoodAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  const intro = str(form, "intro").slice(0, 3000);
  await getDb()
    .update(neighbourhoods)
    .set({ ...(name ? { name: sql`name || ${JSON.stringify({ [city.defaultLocale]: name })}::jsonb` } : {}), intro: sql`intro || ${JSON.stringify({ [city.defaultLocale]: intro })}::jsonb` } as never)
    .where(and(eq(neighbourhoods.id, id), eq(neighbourhoods.cityId, cid)));
  await audit({ cityId: cid, actorId: s.person.id, action: "neighbourhood.update", entityType: "neighbourhood", entityId: id, after: { name, intro } });
  invalidate(city.slug);
}

export async function reassignNeighbourhoodsAction() {
  const { s, city, cid } = await requireAdmin();
  await getDb().execute(sql`SELECT reassign_listing_neighbourhoods(${cid}::uuid)`);
  await audit({ cityId: cid, actorId: s.person.id, action: "neighbourhood.reassign_all", entityType: "city", entityId: cid });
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

const toSeconds = (v: string): number | null => {
  if (!v) return null;
  const parts = v.split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return null;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
};

export async function tagVideoAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const videoId = str(form, "videoId");
  const listingSlug = str(form, "listingSlug");
  const neighbourhoodSlug = str(form, "neighbourhoodSlug");
  const startS = toSeconds(str(form, "start"));
  let listingId: string | null = null;
  let neighbourhoodId: string | null = null;
  if (listingSlug) listingId = (await rows<{ id: string }>(sql`SELECT id FROM listings WHERE city_id = ${cid} AND slug = ${listingSlug}`))[0]?.id ?? null;
  else if (neighbourhoodSlug) neighbourhoodId = (await rows<{ id: string }>(sql`SELECT id FROM neighbourhoods WHERE city_id = ${cid} AND slug = ${neighbourhoodSlug}`))[0]?.id ?? null;
  if (!listingId && !neighbourhoodId) return;
  await getDb().insert(videoTags).values({ videoId, listingId, neighbourhoodId, startS });
  await audit({ cityId: cid, actorId: s.person.id, action: "video.tag", entityType: "video", entityId: videoId, after: { listingSlug, neighbourhoodSlug, startS } });
  invalidate(city.slug);
}

export async function untagVideoAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "tagId");
  await getDb().delete(videoTags).where(eq(videoTags.id, id));
  await audit({ cityId: cid, actorId: s.person.id, action: "video.untag", entityType: "video_tag", entityId: id });
  invalidate(city.slug);
}

// ─── Votes & fraud ──────────────────────────────────────────────────────

export async function removeVotesAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const voterEmail = str(form, "voterEmail").toLowerCase();
  const targetType = str(form, "targetType") as "listing" | "neighbourhood";
  const targetId = str(form, "targetId");
  const sinceHours = Number(str(form, "sinceHours")) || 0;
  const reason = str(form, "reason") || "admin";
  let voterId: string | undefined;
  if (voterEmail) voterId = (await findPersonByEmail(voterEmail))?.id;
  if (voterEmail && !voterId) return;
  const n = await removeVotes(
    { voterId, target: targetId ? { type: targetType, id: targetId } : undefined, since: sinceHours ? new Date(Date.now() - sinceHours * 3600_000) : undefined },
    reason,
  );
  if (form.get("ban") === "on" && voterId) await getPiiDb().update(people).set({ bannedAt: new Date() }).where(eq(people.id, voterId));
  await audit({ cityId: cid, actorId: s.person.id, action: "votes.remove", entityType: targetId ? targetType : "voter", entityId: targetId || voterId, after: { removed: n, reason, sinceHours, banned: form.get("ban") === "on" } });
  invalidate(city.slug);
}

export async function resolveFraudFlagAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const status = str(form, "status") === "actioned" ? "actioned" : "dismissed";
  await getDb().update(fraudFlags).set({ status, resolvedBy: s.person.id, resolvedAt: new Date() }).where(and(eq(fraudFlags.id, id), eq(fraudFlags.cityId, cid)));
  await audit({ cityId: cid, actorId: s.person.id, action: `fraud.${status}`, entityType: "fraud_flag", entityId: id });
  invalidate(city.slug);
}

// ─── Seed runs ──────────────────────────────────────────────────────────

export async function excludeSeedCandidateAction(form: FormData) {
  await requireAdmin();
  await getDb().update(seedCandidates).set({ excluded: str(form, "excluded") === "1" }).where(eq(seedCandidates.id, str(form, "id")));
  refresh();
}

export async function decideSeedRunAction(form: FormData) {
  const { s, city, cid } = await requireAdmin();
  const id = str(form, "id");
  const decision = str(form, "decision");
  if (decision === "discard") await getDb().update(seedRuns).set({ status: "discarded" }).where(and(eq(seedRuns.id, id), eq(seedRuns.cityId, cid)));
  else {
    await getDb().update(seedRuns).set({ status: "approved", approvedBy: s.person.id, approvedAt: new Date() }).where(and(eq(seedRuns.id, id), eq(seedRuns.cityId, cid)));
    await importSeedRun(id);
  }
  await audit({ cityId: cid, actorId: s.person.id, action: `seed.${decision}`, entityType: "seed_run", entityId: id });
  invalidate(city.slug);
}

// ─── Messages ───────────────────────────────────────────────────────────

export async function markMessageHandledAction(form: FormData) {
  await requireAdmin();
  await getPiiDb().update(contactMessages).set({ handledAt: new Date() }).where(eq(contactMessages.id, str(form, "id")));
  refresh();
}

// ─── Videos: sync now ───────────────────────────────────────────────────

/** Same job as the 6-hourly cron, on demand. */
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
