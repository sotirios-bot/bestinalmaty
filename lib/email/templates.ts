import type { CityConfig } from "@/config/cities/schema";
import type { EmailMessage } from "./types";

/**
 * Transactional emails. Plain text first (always sent), with a minimal HTML
 * version. Keep them short and free of tracking pixels.
 */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function wrap(city: CityConfig, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#F4F4F2;font-family:Inter,Arial,sans-serif;color:#0B1F33">
<div style="max-width:520px;margin:0 auto;padding:24px">
<div style="background:#FEC50C;border:2px solid #0B1F33;border-radius:16px;padding:14px 20px;font-weight:800;font-size:20px">${esc(city.brandName)}</div>
<div style="background:#fff;border:2px solid #0B1F33;border-radius:16px;padding:24px;margin-top:12px;font-size:16px;line-height:1.5">${bodyHtml}</div>
<p style="font-size:12px;color:#5b6b7c;margin-top:16px">${esc(city.legalEntity.name)} · ${esc(city.legalEntity.address)}</p>
</div></body></html>`;
}

export function signInLinkEmail(city: CityConfig, to: string, url: string, listingName?: string | null): EmailMessage {
  const what = listingName ? `confirm your email and send ${listingName} for review` : "sign in to your business dashboard";
  return {
    to,
    subject: listingName ? `Confirm your email to list ${listingName}` : `Your ${city.brandName} sign-in link`,
    tag: listingName ? "owner-link-submit" : "owner-link",
    text: `Click this link to ${what}:\n\n${url}\n\nThe link works once and expires in 30 minutes. If you didn't ask for this, you can ignore this email.`,
    html: wrap(
      city,
      `<p>Click the button to ${esc(what)}.</p><p style="margin:24px 0"><a href="${esc(url)}" style="display:inline-block;background:#0B1F33;color:#fff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">${listingName ? "Confirm my email" : "Sign in"}</a></p><p style="color:#5b6b7c">The link works once and expires in 30 minutes. If you didn't ask for it, ignore this email.</p>`,
    ),
  };
}

export function reviewOutcomeEmail(
  city: CityConfig,
  to: string,
  listingName: string,
  outcome: "approved" | "rejected" | "changes_requested",
  url: string,
  reason?: string | null,
): EmailMessage {
  const head =
    outcome === "approved" ? `${listingName} is live` : outcome === "rejected" ? `We couldn't approve ${listingName}` : `${listingName}: changes needed`;
  const body =
    outcome === "approved"
      ? `Good news: your listing is now live on ${city.brandName}.\n\n${url}`
      : `${reason ? `Reason: ${reason}\n\n` : ""}${outcome === "rejected" ? "You can reply to this email if you think this is a mistake." : "Please update your listing from your dashboard and we'll review it again."}\n\n${url}`;
  return {
    to,
    subject: head,
    tag: `review-${outcome}`,
    text: body,
    html: wrap(city, `<h1 style="font-size:22px;margin:0 0 12px">${esc(head)}</h1>${body.split("\n\n").map((p) => `<p>${esc(p)}</p>`).join("")}`),
  };
}

export function receiptEmail(city: CityConfig, to: string, listingName: string, amountKZT: number, orderId: string, paidUntil: Date): EmailMessage {
  const until = paidUntil.toISOString().slice(0, 10);
  const amount = `${amountKZT.toLocaleString("en-US")} KZT`;
  return {
    to,
    subject: `Receipt: ${city.brandName} paid plan for ${listingName}`,
    tag: "receipt",
    text: `Thank you. We received ${amount} for the yearly paid plan for "${listingName}".\n\nOrder: ${orderId}\nActive until: ${until} (renews automatically; cancel any time from your dashboard).\n\nYour payment was processed by PayPro Global, who also send their own invoice.`,
    html: wrap(city, `<h1 style="font-size:22px;margin:0 0 12px">Thank you</h1><p>We received <strong>${esc(amount)}</strong> for the yearly paid plan for <strong>${esc(listingName)}</strong>.</p><p>Order: ${esc(orderId)}<br>Active until: ${esc(until)} (renews automatically; cancel any time from your dashboard).</p><p style="color:#5b6b7c">Processed by PayPro Global, who also send their own invoice.</p>`),
  };
}

export function contactNotificationEmail(city: CityConfig, to: string, kind: "contact" | "collaborate" | "claim", from: { name: string; email: string; company?: string | null }, message: string): EmailMessage {
  const label = kind === "collaborate" ? "Collaboration request" : kind === "claim" ? "Listing claim" : "Contact message";
  const text = `${label} from ${from.name} <${from.email}>${from.company ? ` (${from.company})` : ""}\n\n${message}`;
  return { to, subject: `${label}: ${from.name}`, tag: `form-${kind}`, replyTo: from.email, text, html: wrap(city, `<p><strong>${esc(label)}</strong> from ${esc(from.name)} &lt;${esc(from.email)}&gt;${from.company ? ` (${esc(from.company)})` : ""}</p><p style="white-space:pre-wrap">${esc(message)}</p>`) };
}
