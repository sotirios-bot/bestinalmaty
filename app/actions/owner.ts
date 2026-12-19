"use server";

import { eq } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { people } from "@/db/schema/pii";
import type { ActionResult } from "@/lib/actions";
import { issueCode, verifyCode } from "@/lib/auth/codes";
import { ensurePerson } from "@/lib/auth/people";
import { createSession } from "@/lib/auth/session";
import { requestCity } from "@/lib/city/request";
import { isDisposableEmail, isValidEmail } from "@/lib/content/disposable";
import { getEmailProvider } from "@/lib/email";
import { signInCodeEmail } from "@/lib/email/templates";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp, userAgent } from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";

/** Business owners sign in with an emailed code (no passwords). */
export async function startOwnerSignin(input: { email: string; turnstileToken?: string | null }): Promise<ActionResult> {
  const city = await requestCity();
  const email = input.email.trim().toLowerCase();
  const ip = await clientIp();
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
  if (isDisposableEmail(email)) return { ok: false, error: "disposable_email" };
  if (!(await verifyTurnstile(input.turnstileToken, ip))) return { ok: false, error: "bot_check_failed" };
  if (!(await hitAll([{ key: `owner-signin:ip:${ipHash(ip)}`, max: 10, windowSeconds: 3600 }, { key: `owner-signin:email:${ipHash(email)}`, max: 5, windowSeconds: 3600 }]))) {
    return { ok: false, error: "rate_limited" };
  }
  const issued = await issueCode(email, "owner_signin");
  if (issued.ok) await getEmailProvider().send(signInCodeEmail(city, email, issued.code, "owner"));
  return { ok: true };
}

export async function verifyOwnerSignin(input: { email: string; code: string }): Promise<ActionResult> {
  const email = input.email.trim().toLowerCase();
  const ip = await clientIp();
  if (!(await hitAll([{ key: `owner-verify:ip:${ipHash(ip)}`, max: 30, windowSeconds: 3600 }]))) return { ok: false, error: "rate_limited" };
  const res = await verifyCode(email, "owner_signin", input.code);
  if (!res.ok) return { ok: false, error: `code_${res.reason}` };
  const person = await ensurePerson(email, "owner", { ipHash: ipHash(ip) });
  if (person.bannedAt) return { ok: false, error: "code_invalid" };
  if (!person.emailVerifiedAt) await getPiiDb().update(people).set({ emailVerifiedAt: new Date() }).where(eq(people.id, person.id));
  await createSession(person.id, { userAgent: await userAgent() });
  return { ok: true };
}
