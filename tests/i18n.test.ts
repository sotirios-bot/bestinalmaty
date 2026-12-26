import { describe, expect, it } from "vitest";
import { createTranslator, format, lookup } from "@/lib/i18n/messages";
import { typeset } from "@/lib/i18n/typeset";
import { BUSINESS_CTA, PRIMARY_NAV } from "@/lib/nav";
import en from "@/messages/en.json";

describe("i18n", () => {
  it("formats variables and leaves unknown ones alone", () => {
    expect(format("Hi {name}, {x}", { name: "Aru" })).toBe("Hi Aru, {x}");
  });

  it("looks up nested keys", () => {
    expect(lookup(en, "nav.contact")).toBe("Contact");
    expect(lookup(en, "nav")).toBeUndefined();
    expect(lookup(en, "nope.nope")).toBeUndefined();
  });

  it("injects city and brand so copy never hard-codes a city", () => {
    const t = createTranslator("en", { city: "Astana", brandName: "Best in Astana" });
    expect(t("home.title")).toBe("See Astana like a local");
    expect(t("meta.defaultTitle")).toBe("Best\u00a0in\u00a0Astana: your travel guide to Astana");
  });

  it("keeps names, numbers with units and Russian short words on one line", () => {
    expect(typeset("Best in Kazakhstan")).toBe("Best\u00a0in\u00a0Kazakhstan");
    expect(typeset("highs of 28–31 °C, 15.4 km, 40 minutes")).toBe("highs of 28–31\u00a0°C, 15.4\u00a0km, 40 minutes");
    expect(typeset("Отправить заявку в WhatsApp")).toBe("Отправить заявку в\u00a0WhatsApp");
    expect(typeset("Almaty-2, YouTube-канала, Tamgaly-Tas")).toBe("Almaty\u20112, YouTube\u2011канала, Tamgaly-Tas");
    const once = typeset("Поездки на день из Алматы и обратно");
    expect(typeset(once)).toBe(once);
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
