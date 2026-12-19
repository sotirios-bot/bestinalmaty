"use server";

import { getPiiDb } from "@/db/client";
import { contactMessages } from "@/db/schema/pii";
import type { ActionResult } from "@/lib/actions";
import { requestCity } from "@/lib/city/request";
import { isValidEmail } from "@/lib/content/disposable";
import { getEmailProvider } from "@/lib/email";
import { contactNotificationEmail } from "@/lib/email/templates";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp } from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { originFor } from "@/lib/seo/site";

export async function sendMessageAction(input: {
  kind: "contact" | "collaborate" | "claim";
  /** For claims: the listing the sender says they run. */
  listingSlug?: string;
  name: string;
  email: string;
  company?: string;
  topic?: string;
  message: string;
  consent: boolean;
  turnstileToken?: string | null;
  honeypot?: string;
}): Promise<ActionResult> {
  if (input.honeypot) return { ok: true };
  const city = await requestCity();
  const ip = await clientIp();
  const name = input.name.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase();
  const message = input.message.trim().slice(0, 5000);
  if (!name) return { ok: false, error: "name_required" };
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
  if (message.length < 20) return { ok: false, error: "message_required" };
  if (!input.consent) return { ok: false, error: "consent_required" };
  if (!(await verifyTurnstile(input.turnstileToken, ip))) return { ok: false, error: "bot_check_failed" };
  if (!(await hitAll([{ key: `contact:${ipHash(ip)}`, max: 5, windowSeconds: 3600 }]))) return { ok: false, error: "rate_limited" };
  const prefix = input.kind === "claim" && input.listingSlug ? `[claim: ${await originFor(city)}/p/${input.listingSlug.slice(0, 200)}] ` : input.topic ? `[${input.topic}] ` : "";
  const body = prefix + message;
  await getPiiDb().insert(contactMessages).values({ citySlug: city.slug, kind: input.kind, name, email, company: input.company?.trim().slice(0, 120) || null, message: body });
  const to = city.contactEmail ?? process.env.ADMIN_EMAILS?.split(",")[0]?.trim();
  if (to) await getEmailProvider().send(contactNotificationEmail(city, to, input.kind, { name, email, company: input.company }, body));
  return { ok: true };
}
