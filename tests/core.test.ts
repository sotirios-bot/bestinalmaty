import { describe, expect, it } from "vitest";
import { POPULAR_PASSPORTS, VISA_RULES } from "@/content/almaty/visas";
import { NUMBERS, PHRASEBOOK } from "@/content/almaty/phrases";
import { BUSES, METRO } from "@/content/almaty/transit";
import { formatPhone, whatsappUrl } from "@/lib/whatsapp";

describe("WhatsApp links", () => {
  it("opens a chat with the message filled in", () => {
    expect(whatsappUrl("77012345678", "Hello, Kok-Tobe & co\nLine 2")).toBe("https://wa.me/77012345678?text=Hello%2C%20Kok-Tobe%20%26%20co%0ALine%202");
    expect(whatsappUrl("77012345678")).toBe("https://wa.me/77012345678");
  });
  it("gives no link while our number is not set", () => {
    expect(whatsappUrl(null, "Hi")).toBeNull();
  });
  it("formats a Kazakh number for display", () => {
    expect(formatPhone("77012345678")).toBe("+7 701 234 56 78");
  });
});

describe("visa rules", () => {
  it("covers every popular passport with a known regime", () => {
    for (const p of POPULAR_PASSPORTS) expect(VISA_RULES[p]?.r, p).toMatch(/^(free|evisa|visa|arrival)$/);
  });
  it("gives the number of days for every visa-free passport, and only for those", () => {
    for (const [code, rule] of Object.entries(VISA_RULES)) {
      expect(code).toMatch(/^[A-Z]{2}$/);
      if (rule.r === "free") expect(rule.days, code).toBeGreaterThan(0);
      else expect(rule.days, code).toBeUndefined();
    }
  });
  it("matches the Foreign Ministry's table for a few well-known cases", () => {
    expect(VISA_RULES.US).toEqual({ r: "free", days: 30 });
    expect(VISA_RULES.CN).toMatchObject({ r: "free", days: 30, note: "china" });
    expect(VISA_RULES.IN).toMatchObject({ r: "free", days: 14, note: "cap42" });
    expect(VISA_RULES.RU).toMatchObject({ r: "free", days: 90 });
  });
});

describe("phrasebook and transit data", () => {
  it("has every phrase in Kazakh and Russian, each with a Latin spelling", () => {
    for (const g of PHRASEBOOK)
      for (const p of g.phrases) {
        expect(p.kk && p.ru, p.en).toBeTruthy();
        expect(p.kkLatin, p.kk).toMatch(/[a-z]/i);
        expect(p.ruLatin, p.ru).toMatch(/[a-z]/i);
        expect(p.en && p.zh, p.ru).toBeTruthy();
      }
    expect(NUMBERS.every((n) => n.ru && n.kk && n.ruLatin && n.kkLatin)).toBe(true);
  });
  it("lists the 12 metro stations and unique bus numbers", () => {
    expect(METRO.stations).toHaveLength(12);
    expect(new Set(BUSES.map((b) => b.number)).size).toBe(BUSES.length);
  });
});
