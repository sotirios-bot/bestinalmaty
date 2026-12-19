import { describe, expect, it } from "vitest";
import almaty from "@/config/cities/almaty";
import { defineCity } from "@/config/cities/schema";
import { cityForHost, decideRoute, publicPath } from "@/lib/city/routing";

const astana = defineCity({
  ...almaty,
  slug: "astana",
  name: "Astana",
  brandName: "Best in Astana",
  domain: "bestinastana.com",
  aliases: [],
  locales: ["en", "ru"],
  map: { ...almaty.map, center: [71.43, 51.13] },
  bounds: [71.2, 51.0, 71.7, 51.3],
});
const cities = [almaty, astana];
const preview = { defaultCity: "almaty", isProduction: false };
const prod = { defaultCity: "almaty", isProduction: true };

describe("cityForHost", () => {
  it("matches domains, aliases, ports and case", () => {
    expect(cityForHost(cities, "bestinalmaty.com")?.slug).toBe("almaty");
    expect(cityForHost(cities, "WWW.BestInAlmaty.com:443")?.slug).toBe("almaty");
    expect(cityForHost(cities, "bestinastana.com")?.slug).toBe("astana");
    expect(cityForHost(cities, "evil.com")).toBeUndefined();
    expect(cityForHost(cities, null)).toBeUndefined();
  });
});

describe("decideRoute", () => {
  it("rewrites default-locale URLs without a prefix", () => {
    expect(decideRoute(cities, prod, "bestinalmaty.com", "/")).toMatchObject({ kind: "rewrite", pathname: "/almaty/en" });
    expect(decideRoute(cities, prod, "bestinalmaty.com", "/c/cafes/medeu")).toMatchObject({
      kind: "rewrite",
      locale: "en",
      pathname: "/almaty/en/c/cafes/medeu",
    });
  });

  it("serves a city from its own domain", () => {
    expect(decideRoute(cities, prod, "bestinastana.com", "/about")).toMatchObject({ pathname: "/astana/en/about" });
  });

  it("routes enabled non-default locales by prefix", () => {
    expect(decideRoute(cities, prod, "bestinastana.com", "/ru/about")).toMatchObject({ locale: "ru", pathname: "/astana/ru/about" });
    expect(decideRoute(cities, prod, "bestinastana.com", "/ru")).toMatchObject({ pathname: "/astana/ru" });
  });

  it("does not treat a disabled locale as a prefix", () => {
    // Almaty is English-only, so /ru/about is just an unknown path in English.
    expect(decideRoute(cities, prod, "bestinalmaty.com", "/ru/about")).toMatchObject({ pathname: "/almaty/en/ru/about" });
  });

  it("redirects a prefixed default locale to the canonical URL", () => {
    expect(decideRoute(cities, prod, "bestinalmaty.com", "/en/about")).toEqual({ kind: "redirect", pathname: "/about", status: 308 });
    expect(decideRoute(cities, prod, "bestinalmaty.com", "/en")).toEqual({ kind: "redirect", pathname: "/", status: 308 });
  });

  it("cannot reach another city's internal tree", () => {
    expect(decideRoute(cities, prod, "bestinalmaty.com", "/astana/en/about")).toMatchObject({
      pathname: "/almaty/en/astana/en/about",
    });
  });

  it("404s unknown hosts in production but falls back on previews", () => {
    expect(decideRoute(cities, prod, "x.vercel.app", "/")).toEqual({ kind: "not-found" });
    expect(decideRoute(cities, preview, "x.vercel.app", "/")).toMatchObject({ pathname: "/almaty/en" });
    expect(decideRoute(cities, preview, "localhost:3000", "/", new URLSearchParams("city=astana"))).toMatchObject({
      pathname: "/astana/en",
    });
    // The override is ignored on real domains and in production.
    expect(decideRoute(cities, preview, "bestinalmaty.com", "/", new URLSearchParams("city=astana"))).toMatchObject({
      pathname: "/almaty/en",
    });
    expect(decideRoute(cities, prod, "x.vercel.app", "/", new URLSearchParams("city=astana"))).toEqual({ kind: "not-found" });
  });
});

describe("publicPath", () => {
  it("is the inverse of the rewrite", () => {
    expect(publicPath(astana, "en", "/about")).toBe("/about");
    expect(publicPath(astana, "ru", "/about")).toBe("/ru/about");
    expect(publicPath(astana, "ru", "/")).toBe("/ru");
    expect(publicPath(astana, "en", "about")).toBe("/about");
  });
});
