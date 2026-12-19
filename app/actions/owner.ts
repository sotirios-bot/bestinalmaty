"use server";

import { and, eq } from "drizzle-orm";
import { getDb, getPiiDb } from "@/db/client";
import { people } from "@/db/schema/pii";
import { wizardDrafts } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { consumeLinkToken, issueLinkToken } from "@/lib/auth/magic";
import { ensurePerson } from "@/lib/auth/people";
import { createSession } from "@/lib/auth/session";
import { requestCity } from "@/lib/city/request";
import { isDisposableEmail, isValidEmail } from "@/lib/content/disposable";
import { cityId } from "@/lib/data/city";
import { getEmailProvider } from "@/lib/email";
import { signInLinkEmail } from "@/lib/email/templates";
import { submitPendingListing } from "@/lib/listings/submit";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp, userAgent } from "@/lib/security/request";
import { originFor } from "@/lib/seo/site";
import { verifyTurnstile } from "@/lib/security/turnstile";

/** Only same-site paths are allowed as the place to land after signing in. */
const safeNext = (next: string | null | undefined) => (next && next.startsWith("/") && !next.startsWith("//") ? next.slice(0, 300) : "/dashboard");

/** Checks the email and limits, then emails a one-click sign-in link. */
export async function sendOwnerLink(email: string, next: string, listingName?: string | null): Promise<ActionResult> {
  const city = await requestCity();
  const ip = await clientIp();
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
  if (isDisposableEmail(email)) return { ok: false, error: "disposable_email" };
  if (!(await hitAll([{ key: `owner-link:ip:${ipHash(ip)}`, max: 10, windowSeconds: 3600 }, { key: `owner-link:email:${ipHash(email)}`, max: 5, windowSeconds: 3600 }]))) {
    return { ok: false, error: "rate_limited" };
  }
  const issued = await issueLinkToken(email);
  if (!issued.ok) return { ok: true }; // a link was sent seconds ago; don't send another
  const url = `${await originFor(city)}/signin/link?t=${issued.token}&next=${encodeURIComponent(safeNext(next))}`;
  await getEmailProvider().send(signInLinkEmail(city, email, url, listingName));
  return { ok: true };
}

/** Business owners sign in with a link sent to their email (no passwords, no codes). */
export async function startOwnerSignin(input: { email: string; next?: string; turnstileToken?: string | null }): Promise<ActionResult> {
  const ip = await clientIp();
  if (!(await verifyTurnstile(input.turnstileToken, ip))) return { ok: false, error: "bot_check_failed" };
  return sendOwnerLink(input.email.trim().toLowerCase(), input.next ?? "/dashboard");
}

/**
 * The person clicked the link in their email: verify the email, sign them in
 * and, if they came from "Add your business", send their listing for review.
 */
export async function finishOwnerLink(input: { token: string; next?: string }): Promise<
  { ok: true; next: string; submitted?: string; duplicate?: string; invalid?: boolean } | { ok: false; error: string }
> {
  const ip = await clientIp();
  if (!(await hitAll([{ key: `owner-link-use:ip:${ipHash(ip)}`, max: 30, windowSeconds: 3600 }]))) return { ok: false, error: "rate_limited" };
  const email = await consumeLinkToken(input.token);
  if (!email) return { ok: false, error: "link_invalid" };
  const person = await ensurePerson(email, "owner", { ipHash: ipHash(ip) });
  if (person.bannedAt) return { ok: false, error: "link_invalid" };
  if (!person.emailVerifiedAt) await getPiiDb().update(people).set({ emailVerifiedAt: new Date() }).where(eq(people.id, person.id));
  await createSession(person.id, { userAgent: await userAgent() });

  const next = safeNext(input.next);
  const city = await requestCity();
  const cid = await cityId(city.slug);
  const [draft] = await getDb().select().from(wizardDrafts).where(and(eq(wizardDrafts.cityId, cid), eq(wizardDrafts.personId, person.id))).limit(1);
  if (!draft?.data?.pendingSubmit) return { ok: true, next };
  const r = await submitPendingListing(city, person.id, draft.data.listing);
  if (r.ok) return { ok: true, next, submitted: r.name };
  if (r.duplicate) return { ok: true, next, duplicate: r.duplicate };
  return { ok: true, next, invalid: true };
}
