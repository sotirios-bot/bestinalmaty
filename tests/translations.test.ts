import { describe, expect, it } from "vitest";
import { CITY } from "@/config/cities";
import { categoryCopy, cityFacts, guidesText, neighbourhoodList, SPOTS, STAY_AREAS, usefulInfo } from "@/content";
import { ALMATY_CATEGORIES } from "@/content/almaty/categories";
import { PHRASES, SECTION_EXTRAS } from "@/content/almaty/guides";
import { cityNameFor } from "@/lib/i18n/locales";
import { createTranslator } from "@/lib/i18n/messages";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import zh from "@/messages/zh.json";

type Tree = { [k: string]: string | Tree };
const leaves = (o: Tree, p = ""): [string, string][] => Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [[p + k, v] as [string, string]] : leaves(v, `${p}${k}.`)));
const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
const bold = (s: string) => (s.match(/\*\*/g) ?? []).length % 2;

describe.each([
  ["ru", ru],
  ["zh", zh],
] as const)("%s translation", (locale, catalogue) => {
  const enLeaves = leaves(en as Tree);
  const map = new Map(leaves(catalogue as Tree));

  it("has exactly the English keys, with the same {placeholders}", () => {
    expect([...map.keys()].sort()).toEqual(enLeaves.map(([k]) => k).sort());
    for (const [k, v] of enLeaves) expect(vars(map.get(k)!), k).toBe(vars(v));
  });

  it("is actually translated", () => {
    const same = enLeaves.filter(([k, v]) => map.get(k) === v && /[a-z]{3,}/.test(v.replace(/\{\w+\}/g, "")));
    // Brand names and a few codes may stay identical; whole sentences may not.
    expect(same.length / enLeaves.length).toBeLessThan(0.05);
  });

  it("keeps **bold** markers paired", () => {
    for (const [k, v] of map) expect(bold(v), k).toBe(0);
  });

  it("fills {city} with the city's own name", () => {
    expect(createTranslator(locale, { city: cityNameFor(CITY, locale), brandName: CITY.brandName })("about.title")).toContain(CITY.brandName);
  });

  it("has every category page, area, tip and fact", () => {
    for (const key of Object.keys(ALMATY_CATEGORIES)) {
      const c = categoryCopy("almaty", key, locale)!;
      expect(c.faqs, key).toHaveLength(5);
      expect(c.subtitle).not.toBe(ALMATY_CATEGORIES[key].subtitle);
    }
    const areas = neighbourhoodList("almaty", locale);
    const english = neighbourhoodList("almaty");
    expect(areas.map((a) => a.slug)).toEqual(english.map((a) => a.slug));
    // Same coordinates and flags, translated text.
    areas.forEach((a, i) => {
      expect([a.lat, a.lng, a.popular]).toEqual([english[i].lat, english[i].lng, english[i].popular]);
      expect(Boolean(a.tagline)).toBe(Boolean(english[i].tagline));
    });
    const tips = usefulInfo(locale);
    expect(tips.sections.map((s) => [s.key, s.points.length, s.links?.map((l) => l.url)])).toEqual(usefulInfo().sections.map((s) => [s.key, s.points.length, s.links?.map((l) => l.url)]));
    const f = cityFacts(locale);
    expect([f.costOfLiving.usd, f.population.source, f.history.length]).toEqual([cityFacts().costOfLiving.usd, cityFacts().population.source, cityFacts().history.length]);
  });

  it("has every guide page and spot", () => {
    const g = guidesText(locale);
    const e = guidesText();
    for (const s of SPOTS) {
      expect(g.spots[s.id], s.id).toBeTruthy();
      expect(g.spots[s.id].points.length).toBe(e.spots[s.id].points.length);
      expect(g.spots[s.id].facts?.length ?? 0).toBe(e.spots[s.id].facts?.length ?? 0);
    }
    for (const slug of STAY_AREAS) expect(g.whereToStay.areas[slug], slug).toBeTruthy();
    const shape = (list: { id: string; points: string[] }[]) => list.map((s) => [s.id, s.points.length]);
    expect(shape(g.firstTime.sections)).toEqual(shape(e.firstTime.sections));
    expect(shape(g.firstTime.when.seasons)).toEqual(shape(e.firstTime.when.seasons));
    expect(g.dayTrips.howPoints).toHaveLength(e.dayTrips.howPoints.length);
    expect(g.firstTime.phrases.meanings).toHaveLength(PHRASES.length);
    expect(shape(g.gettingAround.sections)).toEqual(shape(e.gettingAround.sections));
    expect(g.thingsToDo.title).not.toBe(e.thingsToDo.title);
  });
});

describe("English guides", () => {
  it("cover every spot and area", () => {
    const e = guidesText();
    for (const s of SPOTS) expect(e.spots[s.id], s.id).toBeTruthy();
    for (const slug of STAY_AREAS) expect(e.whereToStay.areas[slug], slug).toBeTruthy();
    expect(e.firstTime.phrases.meanings).toHaveLength(PHRASES.length);
  });

  it("source every section of the First-time and Getting around pages", () => {
    const e = guidesText();
    const ids = [...e.firstTime.sections, ...e.gettingAround.sections].map((s) => s.id);
    expect(new Set(ids).size, "section ids are unique across both pages").toBe(ids.length);
    for (const id of ids) expect(SECTION_EXTRAS[id]?.sources?.length, id).toBeGreaterThan(0);
  });

  it("source every spot, with coordinates or a search", () => {
    for (const s of SPOTS) {
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      expect(s.query.length).toBeGreaterThan(3);
      if (s.lat !== undefined) expect(s.lat > 42 && s.lat < 45 && s.lng! > 76 && s.lng! < 80, s.id).toBe(true);
    }
  });
});
