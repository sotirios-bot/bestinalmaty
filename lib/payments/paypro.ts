import { createHash, timingSafeEqual } from "node:crypto";
import { IPN_TYPES, type IpnKind } from "./state";

/**
 * PayPro Global helpers.
 * ⚠ The checkout URL parameters and the IPN signature formula follow PayPro's
 * documentation as we understand it; confirm both against the account's
 * dashboard before launch (docs/OPEN_ITEMS.md → Payments).
 */

export interface CheckoutParams {
  productId: string;
  listingId: string;
  ownerId: string;
  email: string;
  returnUrl: string;
  testMode?: boolean;
}

export function checkoutUrl(p: CheckoutParams): string {
  const u = new URL("https://store.payproglobal.com/checkout");
  u.searchParams.set("products[1][id]", p.productId);
  u.searchParams.set("billing-email", p.email);
  u.searchParams.set("currency", "KZT");
  u.searchParams.set("x-listing_id", p.listingId);
  u.searchParams.set("x-owner_id", p.ownerId);
  u.searchParams.set("x-return_url", p.returnUrl);
  if (p.testMode) u.searchParams.set("use-test-mode", "true");
  return u.toString();
}

export interface ParsedIpn {
  eventKey: string;
  typeName: string;
  kind: IpnKind;
  orderId: string;
  subscriptionId: string | null;
  amount: number;
  currency: string;
  listingId: string | null;
  ownerId: string | null;
  email: string | null;
  testMode: boolean;
  periodEnd: Date | null;
}

/** Custom fields arrive as "x-listing_id=…,x-owner_id=…" (or one per line). */
export function parseCustomFields(raw: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (raw ?? "").split(/[,\n;]/)) {
    const [k, ...v] = part.split("=");
    if (k?.trim()) out[k.trim().replace(/^x-/, "")] = decodeURIComponent(v.join("=").trim());
  }
  return out;
}

export function parseIpn(body: Record<string, string>): ParsedIpn {
  const typeName = body.IPN_TYPE_NAME ?? "";
  const custom = parseCustomFields(body.ORDER_CUSTOM_FIELDS ?? body.CUSTOM_FIELDS);
  const orderId = body.ORDER_ID ?? "";
  const end = body.SUBSCRIPTION_NEXT_CHARGE_DATE || body.SUBSCRIPTION_EXPIRATION_DATE;
  const periodEnd = end && !Number.isNaN(Date.parse(end)) ? new Date(end) : null;
  return {
    // Same order can emit several IPN types; the pair is unique.
    eventKey: `${typeName}:${orderId}:${body.SUBSCRIPTION_RENEWAL_NUMBER ?? body.IPN_ID ?? ""}`,
    typeName,
    kind: IPN_TYPES[typeName] ?? "ignored",
    orderId,
    subscriptionId: body.SUBSCRIPTION_ID || null,
    amount: Math.round(Number(body.ORDER_TOTAL_AMOUNT ?? body.ORDER_TOTAL_AMOUNT_WITH_TAXES ?? 0)),
    currency: body.ORDER_CURRENCY_CODE ?? "",
    listingId: custom.listing_id ?? null,
    ownerId: custom.owner_id ?? null,
    email: body.CUSTOMER_EMAIL ?? null,
    testMode: body.TEST_MODE === "1" || body.TEST_MODE === "true",
    periodEnd,
  };
}

/**
 * Signature check: sha256 over ORDER_ID, ORDER_STATUS, ORDER_TOTAL_AMOUNT,
 * CUSTOMER_EMAIL, the IPN validation key, TEST_MODE and IPN_TYPE_NAME.
 */
export function verifyIpnSignature(body: Record<string, string>, secret: string): boolean {
  const given = (body.SIGNATURE ?? body.HASH ?? "").toLowerCase();
  if (!given || !secret) return false;
  const base = [body.ORDER_ID, body.ORDER_STATUS, body.ORDER_TOTAL_AMOUNT, body.CUSTOMER_EMAIL, secret, body.TEST_MODE, body.IPN_TYPE_NAME].map((v) => v ?? "").join("");
  const expected = createHash("sha256").update(base).digest("hex");
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
