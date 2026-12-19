"use server";

import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { randomUUID } from "node:crypto";
import { getDb } from "@/db/client";
import { claims, listings } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { issueCode, verifyCode } from "@/lib/auth/codes";
import { ownerSession } from "@/lib/auth/guards";
import { tags } from "@/lib/cache-tags";
import { requestCity } from "@/lib/city/request";
import { isValidEmail } from "@/lib/content/disposable";
import { cityId } from "@/lib/data/city";
import { getEmailProvider } from "@/lib/email";
import { claimCodeEmail } from "@/lib/email/templates";
import { approveClaim, emailMatchesWebsite, openClaimFor } from "@/lib/listings/claims";
import { hitAll } from "@/lib/security/rate-limit";

async function claimable(slug: string) {
  const city = await requestCity();
  const [l] = await getDb()
    .select({ id: listings.id, name: listings.name, website: listings.website, claimed: listings.claimed, status: listings.status })
    .from(listings)
    .where(and(eq(listings.cityId, await cityId(city.slug)), eq(listings.slug, slug)))
    .limit(1);
  return { city, listing: l && ["seeded", "live"].includes(l.status) ? l : undefined };
}

/** Starts a claim by business-email code or by a phone call from our team. */
export async function startClaimAction(input: { slug: string; method: "code_email" | "code_phone"; businessEmail?: string }): Promise<ActionResult> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  const { city, listing } = await claimable(input.slug);
  if (!listing) return { ok: false, error: "not_found" };
  if (listing.claimed) return { ok: false, error: "already_claimed" };
  if (!(await hitAll([{ key: `claim:${session.person.id}`, max: 10, windowSeconds: 86400 }]))) return { ok: false, error: "rate_limited" };
  const db = getDb();
  const existing = await openClaimFor(listing.id, session.person.id);

  if (input.method === "code_email") {
    const email = (input.businessEmail ?? "").trim().toLowerCase();
    if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
    if (!emailMatchesWebsite(email, listing.website)) return { ok: false, error: "domain_mismatch" };
    const issued = await issueCode(email, "claim");
    if (issued.ok) await getEmailProvider().send(claimCodeEmail(city, email, issued.code, listing.name));
    if (!existing) await db.insert(claims).values({ listingId: listing.id, personId: session.person.id, method: "code_email", status: "pending_verification" });
    return { ok: true };
  }

  if (!existing) await db.insert(claims).values({ listingId: listing.id, personId: session.person.id, method: "code_phone", status: "pending_review" });
  return { ok: true };
}

export async function verifyClaimCodeAction(input: { slug: string; businessEmail: string; code: string }): Promise<ActionResult> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  const { city, listing } = await claimable(input.slug);
  if (!listing) return { ok: false, error: "not_found" };
  const email = input.businessEmail.trim().toLowerCase();
  if (!emailMatchesWebsite(email, listing.website)) return { ok: false, error: "domain_mismatch" };
  const res = await verifyCode(email, "claim", input.code);
  if (!res.ok) return { ok: false, error: `code_${res.reason}` };
  const claim = await openClaimFor(listing.id, session.person.id);
  if (!claim) return { ok: false, error: "not_found" };
  await getDb().update(claims).set({ verifiedAt: new Date() }).where(eq(claims.id, claim.id));
  // A code sent to the business's own domain is strong proof: approve straight away.
  await approveClaim(claim.id, null);
  revalidateTag(tags.listings(city.slug), "max");
  return { ok: true };
}

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];

/** Document claim: stored privately in Vercel Blob, visible to admins only, deleted 90 days after the decision. */
export async function uploadClaimDocumentAction(form: FormData): Promise<ActionResult> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { ok: false, error: "upload_unavailable" };
  const slug = String(form.get("slug") ?? "");
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "file_required" };
  if (!TYPES.includes(file.type)) return { ok: false, error: "file_type" };
  if (file.size > MAX_BYTES) return { ok: false, error: "file_size" };
  const { listing } = await claimable(slug);
  if (!listing) return { ok: false, error: "not_found" };
  if (listing.claimed) return { ok: false, error: "already_claimed" };
  if (!(await hitAll([{ key: `claim-doc:${session.person.id}`, max: 5, windowSeconds: 86400 }]))) return { ok: false, error: "rate_limited" };
  const { put } = await import("@vercel/blob");
  const ext = file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : "jpg";
  const blob = await put(`claims/${randomUUID()}.${ext}`, file, { access: "private", contentType: file.type });
  await getDb().insert(claims).values({ listingId: listing.id, personId: session.person.id, method: "document", status: "pending_review", evidencePath: blob.pathname });
  return { ok: true };
}
