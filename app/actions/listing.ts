"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getDb } from "@/db/client";
import { listingRevisions, wizardDrafts } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { ownerSession } from "@/lib/auth/guards";
import { tags } from "@/lib/cache-tags";
import { requestCity } from "@/lib/city/request";
import { categoriesFor, cityId } from "@/lib/data/city";
import { validateListing, type ListingErrors } from "@/lib/listings/input";
import { createOwnerListing, findSimilarListings, isDuplicate, isOwner, type DuplicateCandidate } from "@/lib/listings/service";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp } from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { checkContent } from "@/lib/content/rules";
import { normaliseKzPhone } from "@/lib/content/phone";
import { normaliseWebsite } from "@/lib/listings/input";

/** Wizard step "Already listed?": similar names in this city. */
export async function findExistingAction(name: string): Promise<DuplicateCandidate[]> {
  const term = name.trim();
  if (term.length < 2) return [];
  const city = await requestCity();
  if (!(await hitAll([{ key: `wizard-search:${ipHash(await clientIp())}`, max: 60, windowSeconds: 600 }]))) return [];
  return findSimilarListings(await cityId(city.slug), term.slice(0, 120));
}

/** Saves wizard progress to the person's draft (one per person per city). */
export async function saveDraftAction(step: number, data: Record<string, unknown>): Promise<ActionResult> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  const city = await requestCity();
  const cid = await cityId(city.slug);
  const json = JSON.stringify(data);
  if (json.length > 20_000) return { ok: false, error: "too_long" };
  const db = getDb();
  const [existing] = await db.select({ id: wizardDrafts.id }).from(wizardDrafts).where(and(eq(wizardDrafts.cityId, cid), eq(wizardDrafts.personId, session.person.id))).limit(1);
  if (existing) await db.update(wizardDrafts).set({ step, data }).where(eq(wizardDrafts.id, existing.id));
  else await db.insert(wizardDrafts).values({ cityId: cid, personId: session.person.id, step, data });
  return { ok: true };
}

export async function loadDraftAction(): Promise<{ signedIn: boolean; email?: string; step?: number; data?: Record<string, unknown> }> {
  const session = await ownerSession();
  if (!session) return { signedIn: false };
  const city = await requestCity();
  const cid = await cityId(city.slug);
  const [d] = await getDb().select().from(wizardDrafts).where(and(eq(wizardDrafts.cityId, cid), eq(wizardDrafts.personId, session.person.id))).limit(1);
  return { signedIn: true, email: session.person.email, step: d?.step, data: d?.data };
}

/** Final submit: every automatic check, then into the admin review queue. */
export async function submitListingAction(input: {
  listing: unknown;
  agree: boolean;
  plan: "free" | "paid";
  turnstileToken?: string | null;
  honeypot?: string;
}): Promise<ActionResult<{ slug: string }> | { ok: false; error: "invalid"; errors: ListingErrors; rules?: string[] } | { ok: false; error: "duplicate"; duplicate: DuplicateCandidate }> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  if (input.honeypot) return { ok: false, error: "bot_check_failed" };
  if (!input.agree) return { ok: false, error: "agree_required" };
  const city = await requestCity();
  const ip = await clientIp();
  if (!(await verifyTurnstile(input.turnstileToken, ip))) return { ok: false, error: "bot_check_failed" };
  if (!(await hitAll([{ key: `submit:person:${session.person.id}`, max: 5, windowSeconds: 86400 }, { key: `submit:ip:${ipHash(ip)}`, max: 10, windowSeconds: 86400 }]))) {
    return { ok: false, error: "rate_limited" };
  }
  const cats = await categoriesFor(city);
  const checked = validateListing(input.listing, { bounds: city.bounds, categories: cats.map((c) => c.key) });
  if (!checked.ok) return { ok: false, error: "invalid", errors: checked.errors, rules: [...new Set(checked.hits.map((h) => h.kind))] };
  const cid = await cityId(city.slug);
  const similar = await findSimilarListings(cid, checked.value.name, { lng: checked.value.lng, lat: checked.value.lat }, true);
  const dup = similar.find(isDuplicate);
  if (dup) return { ok: false, error: "duplicate", duplicate: dup };
  const row = await createOwnerListing(cid, session.person.id, checked.value, city.defaultLocale);
  await getDb().delete(wizardDrafts).where(and(eq(wizardDrafts.cityId, cid), eq(wizardDrafts.personId, session.person.id)));
  return { ok: true, slug: row.slug };
}

/** Fields an owner may change. Paid-only fields are accepted but only shown while the plan is active. */
export interface ListingEdit {
  shortDescription?: string;
  phone?: string;
  website?: string;
  hours?: { weekday: number; opens: string; closes: string }[];
  priceLevel?: number | null;
  logoUrl?: string;
  longDescription?: string;
  whatsapp?: string;
  socials?: Partial<Record<"instagram" | "tiktok" | "facebook" | "youtube", string>>;
  amenities?: string[];
  faqs?: { question: string; answer: string }[];
  aiProfile?: Record<string, unknown>;
}

/** Owner edits go to the review queue as a revision; they're applied when an admin approves. */
export async function submitEditAction(listingId: string, edit: ListingEdit): Promise<ActionResult> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  if (!(await isOwner(session.person.id, listingId))) return { ok: false, error: "forbidden" };
  if (!(await hitAll([{ key: `edit:${session.person.id}`, max: 20, windowSeconds: 86400 }]))) return { ok: false, error: "rate_limited" };
  const clean: ListingEdit = {};
  if (edit.shortDescription !== undefined) clean.shortDescription = edit.shortDescription.trim().slice(0, 300);
  if (edit.phone !== undefined) {
    const p = edit.phone.trim() ? normaliseKzPhone(edit.phone) : "";
    if (p === null) return { ok: false, error: "phone_invalid" };
    clean.phone = p;
  }
  if (edit.whatsapp !== undefined) {
    const p = edit.whatsapp.trim() ? normaliseKzPhone(edit.whatsapp) : "";
    if (p === null) return { ok: false, error: "phone_invalid" };
    clean.whatsapp = p;
  }
  for (const key of ["website", "logoUrl"] as const) {
    if (edit[key] !== undefined) {
      const w = normaliseWebsite(edit[key]);
      if (w === "invalid") return { ok: false, error: "website_invalid" };
      clean[key] = w ?? "";
    }
  }
  if (edit.socials) {
    clean.socials = {};
    for (const [k, v] of Object.entries(edit.socials)) {
      if (!v) continue;
      const w = normaliseWebsite(v);
      if (w === "invalid") return { ok: false, error: "website_invalid" };
      if (w) clean.socials[k as keyof NonNullable<ListingEdit["socials"]>] = w;
    }
  }
  if (edit.hours) clean.hours = edit.hours.filter((h) => /^\d{2}:\d{2}$/.test(h.opens) && /^\d{2}:\d{2}$/.test(h.closes) && h.weekday >= 0 && h.weekday <= 6).slice(0, 21);
  if (edit.priceLevel !== undefined) clean.priceLevel = edit.priceLevel && edit.priceLevel >= 1 && edit.priceLevel <= 4 ? edit.priceLevel : null;
  if (edit.longDescription !== undefined) clean.longDescription = edit.longDescription.trim().slice(0, 3000);
  if (edit.amenities) clean.amenities = edit.amenities.map((a) => a.trim().slice(0, 60)).filter(Boolean).slice(0, 30);
  if (edit.faqs) clean.faqs = edit.faqs.map((f) => ({ question: f.question.trim().slice(0, 200), answer: f.answer.trim().slice(0, 1000) })).filter((f) => f.question && f.answer).slice(0, 6);
  if (edit.aiProfile) clean.aiProfile = edit.aiProfile;

  const text: Record<string, string> = {
    shortDescription: clean.shortDescription ?? "",
    longDescription: clean.longDescription ?? "",
    amenities: (clean.amenities ?? []).join(" "),
    faqs: (clean.faqs ?? []).map((f) => `${f.question} ${f.answer}`).join(" "),
    ai: JSON.stringify(clean.aiProfile ?? {}),
  };
  const hits = checkContent(text);
  if (hits.length) return { ok: false, error: "content_rules" };

  const db = getDb();
  // One pending revision per listing: a new edit replaces the previous pending one.
  await db.execute(sql`DELETE FROM listing_revisions WHERE listing_id = ${listingId} AND status = 'pending'`);
  await db.insert(listingRevisions).values({ listingId, personId: session.person.id, changes: clean as Record<string, unknown> });
  const city = await requestCity();
  revalidateTag(tags.listings(city.slug), "max");
  return { ok: true };
}
