import { describe, expect, it } from "vitest";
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

describe("transit data", () => {
  it("lists the 12 metro stations and unique bus numbers", () => {
    expect(METRO.stations).toHaveLength(12);
    expect(new Set(BUSES.map((b) => b.number)).size).toBe(BUSES.length);
  });
});
