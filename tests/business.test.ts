import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isShortDuration, parseDuration } from "@/lib/cron/youtube";
import { reminderDue } from "@/lib/cron/plans";
import { isSpike, SPIKE_MIN_VOTES } from "@/lib/cron/fraud";
import { pointInRing, stitchRings, toFeature, type LngLat } from "@/lib/geo/osm";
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
  it("imports only operating places confirmed in 2GIS within 75 m", () => {
    expect(decide(g, [{ ...g, id: "t1", lat: 43.2382 }]).decision).toBe("import");
    expect(decide({ ...g, businessStatus: "CLOSED_PERMANENTLY" }, [{ ...g, id: "t1" }]).reason).toBe("google_status_closed_permanently");
    expect(decide(g, []).reason).toBe("not_in_2gis");
    expect(decide(g, [{ ...g, id: "t1", lat: 43.2395 }]).reason).toBe("too_far");
    expect(decide(g, [{ ...g, id: "t1", name: "Совсем другое место" }]).reason).toBe("name_mismatch");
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

describe("cron helpers", () => {
  it("parses YouTube durations and detects Shorts", () => {
    expect(parseDuration("PT1H2M3S")).toBe(3723);
    expect(parseDuration("PT59S")).toBe(59);
    expect(parseDuration("P1DT1S")).toBe(86401);
    expect(isShortDuration(60, 180)).toBe(true);
    expect(isShortDuration(181, 180)).toBe(false);
    expect(isShortDuration(0, 180)).toBe(false);
  });
  it("schedules plan reminders at 14 and 3 days", () => {
    expect(reminderDue(new Date(now.getTime() + 20 * DAY), now)).toBeNull();
    expect(reminderDue(new Date(now.getTime() + 10 * DAY), now)).toBe("14d");
    expect(reminderDue(new Date(now.getTime() + 2 * DAY), now)).toBe("3d");
    expect(reminderDue(new Date(now.getTime() - DAY), now)).toBeNull();
  });
  it("flags spikes only above the floor and the baseline", () => {
    expect(isSpike(SPIKE_MIN_VOTES - 1, 0)).toBe(false);
    expect(isSpike(SPIKE_MIN_VOTES, 0)).toBe(true);
    expect(isSpike(40, 10)).toBe(false);
    expect(isSpike(60, 10)).toBe(true);
  });
});

describe("OSM boundaries", () => {
  it("stitches split ways into a closed ring, reversing as needed", () => {
    const a: LngLat[] = [[0, 0], [1, 0], [1, 1]];
    const b: LngLat[] = [[0, 0], [0, 1], [1, 1]]; // reversed direction
    const rings = stitchRings([a, b]);
    expect(rings).toHaveLength(1);
    expect(rings[0][0]).toEqual(rings[0][rings[0].length - 1]);
    expect(rings[0]).toHaveLength(5);
  });
  it("assigns inner rings to their outer and builds features", () => {
    const outer = [{ lat: 0, lon: 0 }, { lat: 0, lon: 10 }, { lat: 10, lon: 10 }, { lat: 10, lon: 0 }, { lat: 0, lon: 0 }];
    const inner = [{ lat: 4, lon: 4 }, { lat: 4, lon: 6 }, { lat: 6, lon: 6 }, { lat: 4, lon: 4 }];
    const f = toFeature({ type: "relation", id: 7, tags: { name: "Самал", "name:en": "Samal" }, members: [{ type: "way", role: "outer", geometry: outer }, { type: "way", role: "inner", geometry: inner }] }, "suburb");
    expect(f?.properties).toMatchObject({ name: "Самал", nameEn: "Samal", osmId: 7 });
    expect(f?.geometry.type).toBe("MultiPolygon");
    if (f?.geometry.type === "MultiPolygon") expect(f.geometry.coordinates[0]).toHaveLength(2);
    expect(pointInRing([5, 5], [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]])).toBe(true);
    expect(toFeature({ type: "node", id: 1, lat: 1, lon: 2 }, "x")).toBeNull();
  });
});
