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

const codeBlock = (code: string) =>
  `<p style="font-size:34px;font-weight:800;letter-spacing:8px;background:#F4F4F2;border-radius:12px;padding:12px 0;text-align:center">${esc(code)}</p>`;

export function signInCodeEmail(city: CityConfig, to: string, code: string, purpose: "voter" | "owner" | "admin"): EmailMessage {
  const why =
    purpose === "voter" ? "to confirm your email and start voting" : purpose === "owner" ? "to sign in to your business dashboard" : "to sign in to the admin panel";
  return {
    to,
    subject: `${code} is your ${city.brandName} code`,
    tag: `signin-${purpose}`,
    text: `Your ${city.brandName} code is ${code}\n\nUse it ${why}. It expires in 10 minutes.\n\nIf you didn't ask for this, you can ignore this email.`,
    html: wrap(city, `<p>Use this code ${esc(why)}:</p>${codeBlock(code)}<p style="color:#5b6b7c">It expires in 10 minutes. If you didn't ask for it, ignore this email.</p>`),
  };
}

/** One-click sign-in link for business owners. With a listing name, it also confirms that listing's submission. */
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

export function claimCodeEmail(city: CityConfig, to: string, code: string, listingName: string): EmailMessage {
  return {
    to,
    subject: `Confirm you manage ${listingName}`,
    tag: "claim-code",
    text: `Someone asked to manage "${listingName}" on ${city.brandName}. If that's you, enter this code: ${code}\n\nIt expires in 10 minutes. If it wasn't you, ignore this email.`,
    html: wrap(city, `<p>Someone asked to manage <strong>${esc(listingName)}</strong> on ${esc(city.brandName)}. If that's you, enter this code:</p>${codeBlock(code)}<p style="color:#5b6b7c">It expires in 10 minutes. If it wasn't you, ignore this email.</p>`),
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

export function planReminderEmail(city: CityConfig, to: string, listingName: string, kind: "14d" | "3d" | "expired", renews: boolean, dashboardUrl: string): EmailMessage {
  const subject =
    kind === "expired"
      ? `${listingName} is back on the free plan`
      : `${listingName}: your paid plan ${renews ? "renews" : "ends"} in ${kind === "14d" ? "14" : "3"} days`;
  const text =
    kind === "expired"
      ? `The paid plan for "${listingName}" has ended, so the listing is on the free plan again. Your logo, photos, description and AI profile are kept for 90 days: renew to bring them back.\n\n${dashboardUrl}`
      : renews
        ? `The yearly plan for "${listingName}" renews automatically in ${kind === "14d" ? "14" : "3"} days. To cancel, use your dashboard.\n\n${dashboardUrl}`
        : `The paid plan for "${listingName}" ends in ${kind === "14d" ? "14" : "3"} days. Renew from your dashboard to keep the verified badge and paid features.\n\n${dashboardUrl}`;
  return { to, subject, tag: `plan-${kind}`, text, html: wrap(city, text.split("\n\n").map((p) => `<p>${esc(p)}</p>`).join("")) };
}

export function contactNotificationEmail(city: CityConfig, to: string, kind: "contact" | "collaborate", from: { name: string; email: string; company?: string | null }, message: string): EmailMessage {
  const label = kind === "collaborate" ? "Collaboration request" : "Contact message";
  const text = `${label} from ${from.name} <${from.email}>${from.company ? ` (${from.company})` : ""}\n\n${message}`;
  return { to, subject: `${label}: ${from.name}`, tag: `form-${kind}`, replyTo: from.email, text, html: wrap(city, `<p><strong>${esc(label)}</strong> from ${esc(from.name)} &lt;${esc(from.email)}&gt;${from.company ? ` (${esc(from.company)})` : ""}</p><p style="white-space:pre-wrap">${esc(message)}</p>`) };
}
