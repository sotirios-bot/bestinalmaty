import { describe, expect, it } from "vitest";
import { decideRoute, publicPath } from "@/lib/city/routing";

const en = { locales: ["en"] as const, defaultLocale: "en" as const };
const enRu = { locales: ["en", "ru"] as const, defaultLocale: "en" as const };
const enRuZh = { locales: ["en", "ru", "zh"] as const, defaultLocale: "en" as const };

describe("decideRoute", () => {
  it("rewrites default-locale URLs without a prefix", () => {
    expect(decideRoute(en as never, "/")).toMatchObject({ kind: "rewrite", pathname: "/en" });
    expect(decideRoute(en as never, "/c/cafes")).toMatchObject({ kind: "rewrite", locale: "en", pathname: "/en/c/cafes" });
  });

  it("routes enabled non-default locales by prefix", () => {
    expect(decideRoute(enRu as never, "/ru/about")).toMatchObject({ locale: "ru", pathname: "/ru/about" });
    expect(decideRoute(enRu as never, "/ru")).toMatchObject({ pathname: "/ru" });
  });

  it("routes Chinese at /zh with the same slugs", () => {
    expect(decideRoute(enRuZh as never, "/zh/things-to-do")).toMatchObject({ kind: "rewrite", locale: "zh", pathname: "/zh/things-to-do" });
    expect(decideRoute(enRuZh as never, "/things-to-do")).toMatchObject({ kind: "rewrite", locale: "en", pathname: "/en/things-to-do" });
    expect(publicPath(enRuZh, "zh", "/day-trips")).toBe("/zh/day-trips");
  });

  it("does not treat a disabled locale as a prefix", () => {
    expect(decideRoute(en as never, "/ru/about")).toMatchObject({ pathname: "/en/ru/about" });
  });

  it("redirects a prefixed default locale to the canonical URL", () => {
    expect(decideRoute(en as never, "/en/about")).toEqual({ kind: "redirect", pathname: "/about", status: 308 });
    expect(decideRoute(en as never, "/en")).toEqual({ kind: "redirect", pathname: "/", status: 308 });
  });
});

describe("publicPath", () => {
  it("is the inverse of the rewrite", () => {
    expect(publicPath(enRu, "en", "/about")).toBe("/about");
    expect(publicPath(enRu, "ru", "/about")).toBe("/ru/about");
    expect(publicPath(enRu, "ru", "/")).toBe("/ru");
    expect(publicPath(enRu, "en", "about")).toBe("/about");
  });
});
