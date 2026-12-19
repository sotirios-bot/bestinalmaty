"use server";

import { eq } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { consents, people } from "@/db/schema/pii";
import { issueCode, verifyCode } from "@/lib/auth/codes";
import { VOTER_CONSENT_VERSION } from "@/lib/auth/consent-versions";
import type { ActionResult } from "@/lib/actions";
import { ensurePerson, findPersonByEmail } from "@/lib/auth/people";
import { createSession, destroySession, getSession } from "@/lib/auth/session";
import { canVote } from "@/lib/auth/voter";
import { requestCity } from "@/lib/city/request";
import { isDisposableEmail, isValidEmail } from "@/lib/content/disposable";
import { getEmailProvider } from "@/lib/email";
import { signInCodeEmail } from "@/lib/email/templates";
import { subscribe } from "@/lib/integrations/beehiiv";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp, userAgent } from "@/lib/security/request";
import { grantTurnstilePass } from "@/lib/security/turnstile-pass";
import { verifyTurnstile } from "@/lib/security/turnstile";


/** Step 1: consent + email → beehiiv subscription + 6-digit code by email. */
export async function startVoterSignup(input: {
  email: string;
  newsletterConsent: boolean;
  dataConsent: boolean;
  turnstileToken?: string | null;
  honeypot?: string;
}): Promise<ActionResult> {
  const city = await requestCity();
  const email = input.email.trim().toLowerCase();
  const ip = await clientIp();
  if (input.honeypot) return { ok: true }; // bots fill hidden fields; pretend success
  if (!input.newsletterConsent || !input.dataConsent) return { ok: false, error: "consent_required" };
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
  if (isDisposableEmail(email)) return { ok: false, error: "disposable_email" };
  if (!(await verifyTurnstile(input.turnstileToken, ip))) return { ok: false, error: "bot_check_failed" };
  const ipH = ipHash(ip);
  const allowed = await hitAll([
    { key: `signup:ip:${ipH}`, max: 8, windowSeconds: 3600 },
    { key: `signup:email:${ipHash(email)}`, max: 4, windowSeconds: 3600 },
  ]);
  if (!allowed) return { ok: false, error: "rate_limited" };

  const person = await ensurePerson(email, "voter", { ipHash: ipH });
  if (person.bannedAt) return { ok: false, error: "banned" };
  await getPiiDb().insert(consents).values([
    { personId: person.id, kind: "newsletter", textVersion: VOTER_CONSENT_VERSION, ipHash: ipH },
    { personId: person.id, kind: "personal_data", textVersion: VOTER_CONSENT_VERSION, ipHash: ipH },
  ]);

  try {
    const sub = await subscribe(city.beehiivPublicationId, email, city.domain);
    await getPiiDb()
      .update(people)
      .set({ beehiivSubscriberId: sub.id ?? person.beehiivSubscriberId, beehiivStatus: sub.status, beehiivCheckedAt: new Date() })
      .where(eq(people.id, person.id));
  } catch (err) {
    console.error("[beehiiv] subscribe failed", err);
    return { ok: false, error: "newsletter_unavailable" };
  }

  const issued = await issueCode(email, "voter_signin");
  if (!issued.ok) return { ok: true }; // a code was sent moments ago; the user can use it
  await getEmailProvider().send(signInCodeEmail(city, email, issued.code, "voter"));
  return { ok: true };
}

/** Step 2: code → verified email + session. Passing Turnstile at sign-up also covers the first votes. */
export async function verifyVoterCode(input: { email: string; code: string; turnstileToken?: string | null }): Promise<ActionResult<{ canVote: boolean }>> {
  const city = await requestCity();
  const email = input.email.trim().toLowerCase();
  const ip = await clientIp();
  if (!(await hitAll([{ key: `verify:ip:${ipHash(ip)}`, max: 30, windowSeconds: 3600 }]))) return { ok: false, error: "rate_limited" };
  const result = await verifyCode(email, "voter_signin", input.code);
  if (!result.ok) return { ok: false, error: `code_${result.reason}` };
  const person = await findPersonByEmail(email);
  if (!person) return { ok: false, error: "code_invalid" };
  if (!person.emailVerifiedAt) {
    await getPiiDb().update(people).set({ emailVerifiedAt: new Date() }).where(eq(people.id, person.id));
  }
  await createSession(person.id, { userAgent: await userAgent() });
  const session = await getSession();
  if (session && input.turnstileToken) await grantTurnstilePass(session.id, input.turnstileToken, ip);
  const fresh = (await findPersonByEmail(email))!;
  return { ok: true, canVote: await canVote(fresh, city) };
}

export async function signOut(): Promise<void> {
  await destroySession();
}

/** Who is signed in (for client islands). Never returns more than they need. */
export async function whoAmI(): Promise<{ signedIn: boolean; email?: string; canVote?: boolean; isOwner?: boolean; isAdmin?: boolean }> {
  const session = await getSession();
  if (!session) return { signedIn: false };
  const city = await requestCity();
  return {
    signedIn: true,
    email: session.person.email,
    canVote: await canVote(session.person, city),
    isOwner: session.person.roles.includes("owner"),
    isAdmin: session.person.roles.includes("admin"),
  };
}
