import { describe, expect, it } from "vitest";
import { createTranslator, format, lookup } from "@/lib/i18n/messages";
import { BUSINESS_CTA, PRIMARY_NAV } from "@/lib/nav";
import en from "@/messages/en.json";

describe("i18n", () => {
  it("formats variables and leaves unknown ones alone", () => {
    expect(format("Hi {name}, {x}", { name: "Aru" })).toBe("Hi Aru, {x}");
  });

  it("looks up nested keys", () => {
    expect(lookup(en, "nav.about")).toBe("About");
    expect(lookup(en, "nav")).toBeUndefined();
    expect(lookup(en, "nope.nope")).toBeUndefined();
  });

  it("injects city and brand so copy never hard-codes a city", () => {
    const t = createTranslator("en", { city: "Astana", brandName: "Best in Astana" });
    expect(t("home.title")).toBe("The best of Astana, picked by the people who live here.");
    expect(t("about.title")).toBe("About Best in Astana");
  });

  it("throws on missing keys outside production", () => {
    const t = createTranslator("en");
    // @ts-expect-error unknown key on purpose
    expect(() => t("does.not.exist")).toThrow(/Missing message/);
  });

  it("has a message for every navigation item", () => {
    for (const item of [...PRIMARY_NAV, BUSINESS_CTA]) expect(lookup(en, item.labelKey)).toBeTruthy();
  });

  it("contains no hard-coded city names in English copy", () => {
    expect(JSON.stringify(en)).not.toMatch(/Almaty|Astana/);
  });
});
