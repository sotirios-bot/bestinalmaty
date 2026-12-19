import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_KEYS } from "@/config/categories";
import { CITIES, getCityBySlug } from "@/config/cities";
import almaty from "@/config/cities/almaty";
import { cityConfigSchema, defineCity } from "@/config/cities/schema";
import en from "@/messages/en.json";
import { registerCity, renderCityConfig } from "@/scripts/lib/new-city";

describe("city configs", () => {
  it("are all valid and unique by slug and domain", () => {
    for (const c of CITIES) expect(cityConfigSchema.safeParse(c).success).toBe(true);
    const slugs = CITIES.map((c) => c.slug);
    const hosts = CITIES.flatMap((c) => [c.domain, ...c.aliases]);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(hosts).size).toBe(hosts.length);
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
    expect(getCityBySlug("almaty")).toBe(almaty);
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

describe("new-city generator", () => {
  const template = readFileSync("config/cities/_template.ts.tpl", "utf8");
  const opts = {
    slug: "astana",
    name: "Astana",
    domain: "bestinastana.com",
    timezone: "Asia/Almaty",
    center: [71.4304, 51.1282] as [number, number],
    bounds: [71.2, 51.0, 71.7, 51.3] as [number, number, number, number],
  };

  it("fills every token", () => {
    const out = renderCityConfig(template, opts);
    expect(out).not.toMatch(/__[A-Z]+__/);
    expect(out).toContain('slug: "astana"');
    expect(out).toContain('brandName: "Best in Astana"');
    expect(out).toContain("center: [71.4304, 51.1282]");
  });

  it("produces a config that passes validation", async () => {
    const out = renderCityConfig(template, opts);
    // Evaluate the object literal passed to defineCity.
    const literal = out.slice(out.indexOf("defineCity(") + "defineCity(".length, out.lastIndexOf(")"));
    const parsed = new Function(`return (${literal});`)();
    expect(() => defineCity(parsed)).not.toThrow();
  });

  it("rejects invalid slugs and registers cities once", () => {
    expect(() => renderCityConfig(template, { ...opts, slug: "New York" })).toThrow();
    const index = readFileSync("config/cities/index.ts", "utf8");
    const updated = registerCity(index, "astana");
    expect(updated).toContain('import astana from "./astana";');
    expect(updated).toMatch(/almaty,\n {2}astana,/);
    expect(() => registerCity(updated, "astana")).toThrow(/already/);
  });
});
