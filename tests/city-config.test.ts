import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_KEYS } from "@/config/categories";
import { CITY } from "@/config/cities";
import almaty from "@/config/cities/almaty";
import { cityConfigSchema, defineCity } from "@/config/cities/schema";
import en from "@/messages/en.json";

describe("city config", () => {
  it("is valid", () => {
    expect(cityConfigSchema.safeParse(CITY).success).toBe(true);
  });

  it("Almaty matches the brief", () => {
    expect(almaty).toMatchObject({
      slug: "almaty",
      domain: "bestinalmaty.com",
      defaultLocale: "en",
      locales: ["en"],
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
    for (const key of CATEGORY_KEYS) expect(en.categories[key]).toBeTruthy();
  });
});
