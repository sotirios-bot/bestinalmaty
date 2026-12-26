import { describe, expect, it } from "vitest";
import { CITY } from "@/config/cities";
import almaty from "@/config/cities/almaty";
import { cityConfigSchema, defineCity } from "@/config/cities/schema";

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
      legalEntity: {
        name: "XYZ Lab Pte. Ltd.",
        registration: "UEN 202210553G",
        address: "160 Robinson Road, #14-04, Singapore Business Federation Center, Singapore 068914",
        url: "https://xyzlab.com",
        email: "hello@xyzlab.com",
      },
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

  it("takes our WhatsApp number as digits with the country code", () => {
    expect(defineCity({ ...almaty, whatsapp: "77012345678" }).whatsapp).toBe("77012345678");
    expect(() => defineCity({ ...almaty, whatsapp: "+7 701 234 56 78" })).toThrow(/Digits only/);
  });
});
