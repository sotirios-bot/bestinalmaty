import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, generateTotpSecret, totpAt, verifyTotp } from "@/lib/auth/totp";
import { formatKzPhone, normaliseKzPhone, whatsappUrl } from "@/lib/content/phone";
import { checkContent } from "@/lib/content/rules";
import { hhmm, isOpenAt, monthKey, previousMonthKey } from "@/lib/time";
import { displayScore, wilsonScore } from "@/lib/votes/score";

describe("wilson score", () => {
  it("is null without votes and rewards volume", () => {
    expect(wilsonScore(0, 0)).toBeNull();
    expect(wilsonScore(1, 0)!).toBeCloseTo(20.65, 1);
    expect(wilsonScore(10, 0)!).toBeCloseTo(72.25, 1);
    expect(wilsonScore(100, 0)!).toBeGreaterThan(96);
    expect(wilsonScore(50, 50)!).toBeCloseTo(40.38, 1);
    // A place with many mostly-positive votes beats one with a single vote.
    expect(wilsonScore(90, 10)!).toBeGreaterThan(wilsonScore(3, 0)!);
    expect(wilsonScore(0, 5)!).toBeCloseTo(0, 5);
  });

  it("stays within 0–100", () => {
    for (const [u, d] of [[0, 1], [1, 1], [7, 3], [1000, 1], [0, 1000]]) {
      const s = wilsonScore(u, d)!;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
  });

  it("rounds for display", () => {
    expect(displayScore(72.4)).toBe(72);
    expect(displayScore(null)).toBeNull();
  });
});

describe("TOTP (RFC 6238)", () => {
  // RFC 6238 test secret "12345678901234567890" (SHA-1), truncated to 6 digits.
  const secret = base32Encode(Buffer.from("12345678901234567890"));
  it("matches the RFC test vectors", () => {
    expect(totpAt(secret, 59_000)).toBe("287082");
    expect(totpAt(secret, 1111111109_000)).toBe("081804");
    expect(totpAt(secret, 1234567890_000)).toBe("005924");
  });
  it("accepts ±1 step and rejects others", () => {
    const now = 1_700_000_000_000;
    expect(verifyTotp(secret, totpAt(secret, now - 30_000), now)).toBe(true);
    expect(verifyTotp(secret, totpAt(secret, now - 90_000), now)).toBe(false);
    expect(verifyTotp(secret, "abc", now)).toBe(false);
  });
  it("round-trips base32", () => {
    const s = generateTotpSecret();
    expect(base32Encode(base32Decode(s))).toBe(s);
  });
});

describe("Kazakhstan phone numbers", () => {
  it("normalises common formats to E.164", () => {
    expect(normaliseKzPhone("+7 701 234 56 78")).toBe("+77012345678");
    expect(normaliseKzPhone("8 (727) 123-45-67")).toBe("+77271234567");
    expect(normaliseKzPhone("7012345678")).toBe("+77012345678");
    expect(normaliseKzPhone("+7 (701) 234-5678")).toBe("+77012345678");
  });
  it("rejects non-KZ and malformed numbers", () => {
    expect(normaliseKzPhone("+7 916 123 45 67")).toBeNull(); // Russian mobile
    expect(normaliseKzPhone("+44 20 7946 0958")).toBeNull();
    expect(normaliseKzPhone("12345")).toBeNull();
    expect(normaliseKzPhone("")).toBeNull();
  });
  it("formats for display and WhatsApp", () => {
    expect(formatKzPhone("+77012345678")).toBe("+7 701 234 56 78");
    expect(whatsappUrl("+77012345678")).toBe("https://wa.me/77012345678");
  });
});

describe("content rules", () => {
  it("flags alcohol, massage/adult and off-topic content in EN and RU", () => {
    expect(checkContent({ description: "Great craft beer and wine list" }).map((h) => h.kind)).toContain("alcohol");
    expect(checkContent({ description: "Лучшее пиво в городе" }).map((h) => h.kind)).toContain("alcohol");
    expect(checkContent({ name: "Relax massage studio" }).map((h) => h.kind)).toContain("adult_massage");
    expect(checkContent({ name: "Тайский массаж" }).map((h) => h.kind)).toContain("adult_massage");
    expect(checkContent({ name: "Lucky Casino" }).map((h) => h.kind)).toContain("off_topic");
  });
  it("leaves ordinary hospitality text alone", () => {
    expect(checkContent({ name: "Forum Coffee", description: "Breakfast, gin-free lemonades and a Ginza-style tea room. Spa and banya." })).toEqual([]);
    expect(checkContent({ description: "Family hotel near the Medeu rink with mountain views" })).toEqual([]);
  });
  it("reports the field", () => {
    expect(checkContent({ tags: "vodka" })[0]).toMatchObject({ field: "tags", kind: "alcohol" });
  });
});

describe("time helpers (Asia/Almaty, UTC+5)", () => {
  const tz = "Asia/Almaty";
  it("computes the month in the city's timezone", () => {
    expect(monthKey(new Date("2026-11-30T20:00:00Z"), tz)).toBe("2026-12"); // 01:00 on 1 Dec in Almaty
    expect(monthKey(new Date("2026-11-30T18:00:00Z"), tz)).toBe("2026-11");
    expect(previousMonthKey("2027-01")).toBe("2026-12");
    expect(previousMonthKey("2026-12")).toBe("2026-11");
  });

  it("knows when a place is open, including past midnight", () => {
    const hours = [
      { weekday: 0, opens: "09:00", closes: "22:00" }, // Monday
      { weekday: 4, opens: "18:00", closes: "02:00" }, // Friday into Saturday
    ];
    // Monday 2026-12-21 10:00 Almaty = 05:00 UTC
    expect(isOpenAt(hours, new Date("2026-12-21T05:00:00Z"), tz)).toBe(true);
    expect(isOpenAt(hours, new Date("2026-12-21T17:30:00Z"), tz)).toBe(false); // 22:30
    // Saturday 01:00 Almaty (Friday's late shift) = Friday 20:00 UTC
    expect(isOpenAt(hours, new Date("2026-12-25T20:00:00Z"), tz)).toBe(true);
    expect(isOpenAt(hours, new Date("2026-12-25T22:00:00Z"), tz)).toBe(false); // 03:00
    // 24 hours: 00:00–00:00
    expect(isOpenAt([{ weekday: 1, opens: "00:00", closes: "00:00" }], new Date("2026-12-22T10:00:00Z"), tz)).toBe(true);
    expect(hhmm("09:30:00")).toBe("09:30");
  });
});
