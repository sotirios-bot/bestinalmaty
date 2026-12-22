import { describe, expect, it } from "vitest";
import { BOOKING_PLATFORMS, SPOTS } from "@/content/almaty/guides";
import { groupSources } from "@/components/guide/Sources";
import { googleDirectionsUrl, twoGisDirectionsUrl } from "@/lib/ui/maps";

describe("directions links", () => {
  const medeu = { lat: 43.157903, lng: 77.05648 };

  it("Google Maps: destination only, so it starts from the visitor", () => {
    expect(googleDirectionsUrl(medeu)).toBe("https://www.google.com/maps/dir/?api=1&destination=43.157903%2C77.05648");
    expect(googleDirectionsUrl("Green Bazaar, Almaty")).toBe("https://www.google.com/maps/dir/?api=1&destination=Green%20Bazaar%2C%20Almaty");
  });

  it("2GIS: empty start, then longitude,latitude", () => {
    expect(twoGisDirectionsUrl(medeu)).toBe("https://2gis.kz/almaty/directions/points/%7C77.05648%2C43.157903");
    expect(twoGisDirectionsUrl("Green Bazaar, Almaty")).toBe("https://2gis.kz/almaty/search/Green%20Bazaar%2C%20Almaty");
  });
});

describe("booking links", () => {
  it("plain https links with no tracking codes", () => {
    for (const p of BOOKING_PLATFORMS) {
      const url = new URL(p.url("Charyn Canyon"));
      expect(url.protocol).toBe("https:");
      expect(url.href, p.key).not.toMatch(/partner|aff|aid=|pid=|mcid|utm_/i);
    }
  });

  it("searches for the trip where the site has a search link, else opens its Almaty page", () => {
    const search = ["getyourguide", "viator", "tripadvisor"];
    for (const p of BOOKING_PLATFORMS) {
      const href = p.url("Charyn Canyon");
      if (search.includes(p.key)) expect(href, p.key).toMatch(/Charyn(%20|\+)Canyon/);
      else expect(href.toLowerCase(), p.key).toContain("almaty");
    }
  });

  it("Russian-only sites show on the Russian pages only", () => {
    for (const key of ["tripster", "sputnik8"]) {
      expect(BOOKING_PLATFORMS.find((p) => p.key === key)?.languages, key).toEqual(["ru"]);
    }
  });

  it("every day trip has a search phrase", () => {
    for (const s of SPOTS.filter((x) => x.kind === "trip")) expect(s.query, s.id).toMatch(/\w{4,}/);
  });
});

describe("sources", () => {
  it("groups pages by publisher, in order, without repeats", () => {
    const src = (label: string, url: string) => ({ label, url });
    expect(groupSources([src("gov.kz", "a"), src("Qazinform", "b"), src("gov.kz", "c"), src("gov.kz", "a")])).toEqual([
      { label: "gov.kz", urls: ["a", "c"] },
      { label: "Qazinform", urls: ["b"] },
    ]);
  });
});
