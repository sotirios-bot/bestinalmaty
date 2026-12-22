import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_KEYS } from "@/config/categories";
import { CITY } from "@/config/cities";
import almaty from "@/config/cities/almaty";
import { cityConfigSchema, defineCity } from "@/config/cities/schema";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import zh from "@/messages/zh.json";

describe("city config", () => {
  it("is valid", () => {
    expect(cityConfigSchema.safeParse(CITY).success).toBe(true);
  });

  it("gives the city's name in each of its languages", () => {
    for (const l of almaty.locales) if (l !== almaty.defaultLocale) expect(almaty.localNames[l], l).toBeTruthy();
  });

  it("Almaty matches the brief", () => {
    expect(almaty).toMatchObject({
      slug: "almaty",
      domain: "bestinalmaty.com",
      defaultLocale: "en",
      locales: ["en", "ru", "zh"],
      currency: "KZT",
      timezone: "Asia/Almaty",
      brandColor: "#FEC50C",
      accentColor: "#0B1F33",
      legalEntity: { name: "MYTHEON TECHNOLOGIES LLP", address: "133/1 Gagarin Avenue, Almaty, Kazakhstan" },
    });
    expect(CITY).toBe(almaty);
  });

  it("rejects bad configs with a readable error", () => {
    expect(() => defineCity({ ...almaty, slug: "Bad Slug" })).toThrow(/slug/);
    expect(() => defineCity({ ...almaty, locales: ["ru"] })).toThrow(/defaultLocale/);
    expect(() => defineCity({ ...almaty, bounds: [77, 43, 76, 44] })).toThrow(/bounds/);
    expect(() => defineCity({ ...almaty, map: { ...almaty.map, center: [10, 10] } })).toThrow(/inside bounds/);
    expect(() => defineCity({ ...almaty, brandColor: "yellow" })).toThrow();
  });

  it("every category has a label in every message catalogue", () => {
    expect(CATEGORIES.map((c) => c.key).sort()).toEqual([...CATEGORY_KEYS].sort());
    for (const key of CATEGORY_KEYS) for (const m of [en, ru, zh]) expect(m.categories[key]).toBeTruthy();
  });
});
