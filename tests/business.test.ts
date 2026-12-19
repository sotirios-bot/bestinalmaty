import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isShortDuration, parseDuration } from "@/lib/cron/youtube";
import { normaliseWebsite, slugify, validateListing } from "@/lib/listings/input";
import { checkoutUrl, parseCustomFields, parseIpn, verifyIpnSignature } from "@/lib/payments/paypro";
import { nextPlanState } from "@/lib/payments/state";
import { decide, distanceMeters, nameSimilarity, normaliseName } from "@/lib/seed/match";

const DAY = 86400_000;
const now = new Date("2026-06-01T00:00:00Z");

describe("plan state machine", () => {
  it("first purchase gives a year from now", () => {
    const e = nextPlanState({ tier: "free", paidUntil: null }, { kind: "order_charged", at: now, amountKZT: 1 });
    expect(e).toMatchObject({ type: "extend", recordPayment: "paid" });
    if (e.type === "extend") expect(e.paidUntil.getTime()).toBe(now.getTime() + 365 * DAY);
  });
  it("early renewal stacks on the current end", () => {
    const end = new Date(now.getTime() + 30 * DAY);
    const e = nextPlanState({ tier: "paid", paidUntil: end }, { kind: "subscription_charged", at: now, amountKZT: 1 });
    if (e.type !== "extend") throw new Error("expected extend");
    expect(e.paidUntil.getTime()).toBe(end.getTime() + 365 * DAY);
    expect(e.periodStart).toEqual(end);
  });
  it("lapsed plan restarts from now", () => {
    const e = nextPlanState({ tier: "free", paidUntil: new Date(now.getTime() - DAY) }, { kind: "order_charged", at: now, amountKZT: 1 });
    if (e.type !== "extend") throw new Error("expected extend");
    expect(e.periodStart).toEqual(now);
  });
  it("uses PayPro's period end when it is later", () => {
    const pe = new Date(now.getTime() + 400 * DAY);
    const e = nextPlanState({ tier: "free", paidUntil: null }, { kind: "order_charged", at: now, amountKZT: 1, periodEnd: pe });
    if (e.type !== "extend") throw new Error("expected extend");
    expect(e.paidUntil).toEqual(pe);
  });
  it("refund and chargeback downgrade at once", () => {
    expect(nextPlanState({ tier: "paid", paidUntil: now }, { kind: "refunded", at: now, amountKZT: 1 })).toMatchObject({ type: "downgrade", recordPayment: "refunded" });
    expect(nextPlanState({ tier: "paid", paidUntil: now }, { kind: "chargeback", at: now, amountKZT: 1 })).toMatchObject({ type: "downgrade", recordPayment: "chargeback" });
  });
  it("failed charge and termination keep the paid period", () => {
    expect(nextPlanState({ tier: "paid", paidUntil: now }, { kind: "subscription_charge_failed", at: now, amountKZT: 0 })).toMatchObject({ type: "keep_until_end" });
    expect(nextPlanState({ tier: "paid", paidUntil: now }, { kind: "subscription_terminated", at: now, amountKZT: 0 })).toMatchObject({ type: "keep_until_end", recordPayment: "cancelled" });
  });
  it("ignores unknown events", () => {
    expect(nextPlanState({ tier: "free", paidUntil: null }, { kind: "ignored", at: now, amountKZT: 0 })).toEqual({ type: "none" });
  });
});

describe("PayPro helpers", () => {
  const body = {
    IPN_TYPE_NAME: "OrderCharged",
    ORDER_ID: "123",
    ORDER_STATUS: "Processed",
    ORDER_TOTAL_AMOUNT: "25000.00",
    CUSTOMER_EMAIL: "owner@example.com",
    TEST_MODE: "1",
    ORDER_CUSTOM_FIELDS: "x-listing_id=abc,x-owner_id=def",
    ORDER_CURRENCY_CODE: "KZT",
  };
  it("builds a KZT checkout link with custom fields", () => {
    const u = new URL(checkoutUrl({ productId: "9", listingId: "abc", ownerId: "def", email: "o@x.kz", returnUrl: "https://x/dashboard", testMode: true }));
    expect(u.searchParams.get("products[1][id]")).toBe("9");
    expect(u.searchParams.get("currency")).toBe("KZT");
    expect(u.searchParams.get("x-listing_id")).toBe("abc");
    expect(u.searchParams.get("use-test-mode")).toBe("true");
  });
  it("parses custom fields and the IPN", () => {
    expect(parseCustomFields("x-listing_id=a,x-owner_id=b")).toEqual({ listing_id: "a", owner_id: "b" });
    const p = parseIpn(body);
    expect(p).toMatchObject({ kind: "order_charged", orderId: "123", amount: 25000, listingId: "abc", ownerId: "def", testMode: true });
    expect(p.eventKey).toContain("OrderCharged:123");
  });
  it("verifies the signature and rejects tampering", () => {
    const secret = "s3cret";
    const sig = createHash("sha256").update(["123", "Processed", "25000.00", "owner@example.com", secret, "1", "OrderCharged"].join("")).digest("hex");
    expect(verifyIpnSignature({ ...body, SIGNATURE: sig }, secret)).toBe(true);
    expect(verifyIpnSignature({ ...body, ORDER_TOTAL_AMOUNT: "1.00", SIGNATURE: sig }, secret)).toBe(false);
    expect(verifyIpnSignature({ ...body }, secret)).toBe(false);
    expect(verifyIpnSignature({ ...body, SIGNATURE: sig }, "")).toBe(false);
  });
});

describe("seed matching", () => {
  const g = { id: "g1", name: "Кофейня Нура", address: "Абая 1", lat: 43.238, lng: 76.945, businessStatus: "OPERATIONAL" };
  it("normalises names and scores similar ones high", () => {
    expect(normaliseName("  Кофейня «Нура»  ")).toBe(normaliseName("кофейня нура"));
    expect(nameSimilarity("Кофейня Нура", "Кофейня «Нура»")).toBeGreaterThanOrEqual(0.85);
    expect(nameSimilarity("Кофейня Нура", "Ресторан Алатау")).toBeLessThan(0.85);
  });
  it("measures distance in metres", () => {
    expect(distanceMeters({ lat: 43.238, lng: 76.945 }, { lat: 43.238, lng: 76.945 })).toBe(0);
    const d = distanceMeters({ lat: 43.238, lng: 76.945 }, { lat: 43.2389, lng: 76.945 });
    expect(d).toBeGreaterThan(95);
    expect(d).toBeLessThan(105);
  });
  it("imports only operating places inside the city that pass the content rules", () => {
    const bounds: [number, number, number, number] = [76.7, 43.1, 77.2, 43.4];
    expect(decide(g, bounds).decision).toBe("import");
    expect(decide({ ...g, businessStatus: "CLOSED_PERMANENTLY" }, bounds).reason).toBe("google_status_closed_permanently");
    expect(decide({ ...g, lat: 51.1, lng: 71.4 }, bounds).reason).toBe("outside_city");
    expect(decide({ ...g, address: "" }, bounds).reason).toBe("missing_name_or_address");
    expect(decide({ ...g, name: "Massage salon" }, bounds).reason).toBe("content_rules");
  });
});

describe("listing input", () => {
  const ctx = { bounds: [76.7, 43.05, 77.2, 43.45] as [number, number, number, number], categories: ["cafes", "hotels"] };
  const ok = { name: "Cafe One", categoryKey: "cafes", address: "Abay Ave 1", lat: 43.24, lng: 76.93, phone: "8 701 123 45 67", website: "example.kz" };
  it("accepts and normalises a valid listing", () => {
    const r = validateListing(ok, ctx);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.phone).toBe("+77011234567");
      expect(r.value.website).toBe("https://example.kz/");
    }
  });
  it("rejects pins outside the city, bad phones and unknown categories", () => {
    const r = validateListing({ ...ok, lat: 51.1, lng: 71.4, phone: "12345", categoryKey: "casinos" }, ctx);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toMatchObject({ location: "outside_city", phone: "phone_invalid", category: "category_required" });
  });
  it("accepts a typed category under Other, and checks WhatsApp and stars", () => {
    const r = validateListing({ ...ok, categoryKey: "other", otherCategory: "Bakery", whatsapp: "8 701 123 45 67", starRating: 4 }, ctx);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toMatchObject({ categoryKey: "other", requestedCategory: "Bakery", whatsapp: "+77011234567", starRating: null });
    const bad = validateListing({ ...ok, categoryKey: "other", otherCategory: "", whatsapp: "123" }, ctx);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors).toMatchObject({ otherCategory: "other_required", whatsapp: "phone_invalid" });
    const hotel = validateListing({ ...ok, categoryKey: "hotels", starRating: 4 }, { ...ctx, categories: [...ctx.categories, "hotels"] });
    if (hotel.ok) expect(hotel.value.starRating).toBe(4);
  });
  it("applies the content rules", () => {
    const r = validateListing({ ...ok, name: "Massage salon" }, ctx);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.content).toBe("content_rules");
  });
  it("normalises websites", () => {
    expect(normaliseWebsite("")).toBeNull();
    expect(normaliseWebsite("not a url")).toBe("invalid");
    expect(normaliseWebsite("javascript:alert(1)")).toBe("invalid");
  });
  it("slugifies Cyrillic and Kazakh", () => {
    expect(slugify("Кофейня Нура")).toBe("kofeynya-nura");
    expect(slugify("Көктөбе & Co")).toBe("koktobe-and-co");
    expect(slugify("!!!")).toBe("place");
  });
});

describe("YouTube sync helpers", () => {
  it("parses YouTube durations and detects Shorts", () => {
    expect(parseDuration("PT1H2M3S")).toBe(3723);
    expect(parseDuration("PT59S")).toBe(59);
    expect(parseDuration("P1DT1S")).toBe(86401);
    expect(isShortDuration(60, 180)).toBe(true);
    expect(isShortDuration(181, 180)).toBe(false);
    expect(isShortDuration(0, 180)).toBe(false);
  });

});
