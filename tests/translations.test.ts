import { describe, expect, it } from "vitest";
import { CITY } from "@/config/cities";
import { cityFacts, guidesText, neighbourhoodList, OTHER_AREAS, SPOTS, STAY_AREAS, usefulInfo } from "@/content";
import { SECTION_EXTRAS } from "@/content/almaty/guides";
import { cityNameFor } from "@/lib/i18n/locales";
import { createTranslator } from "@/lib/i18n/messages";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import zh from "@/messages/zh.json";

type Tree = { [k: string]: string | Tree };
const leaves = (o: Tree, p = ""): [string, string][] => Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [[p + k, v] as [string, string]] : leaves(v, `${p}${k}.`)));
const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
const bold = (s: string) => (s.match(/\*\*/g) ?? []).length % 2;
/** How many **bold** parts a text has. */
const bolds = (s: string) => (s.match(/\*\*/g) ?? []).length / 2;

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

  it("has every area, tip and fact", () => {
    const areas = neighbourhoodList("almaty", locale);
    const english = neighbourhoodList("almaty");
    expect(areas.map((a) => a.slug)).toEqual(english.map((a) => a.slug));
    // Same coordinates and flags, translated text.
    areas.forEach((a, i) => {
      expect([a.lat, a.lng, a.popular]).toEqual([english[i].lat, english[i].lng, english[i].popular]);
      expect(Boolean(a.tagline)).toBe(Boolean(english[i].tagline));
    });
    const tips = usefulInfo(locale);
    const shape = (u: ReturnType<typeof usefulInfo>) => u.sections.map((s) => [s.key, s.emoji, s.points.length, s.links?.map((l) => l.url)]);
    expect(shape(tips)).toEqual(shape(usefulInfo()));
    // The key words are in bold, as in English.
    tips.sections.forEach((s, i) => s.points.forEach((p, j) => expect(bolds(p) > 0, `${s.key} ${j}`).toBe(bolds(usefulInfo().sections[i].points[j]) > 0)));
    const f = cityFacts(locale);
    // Years stay as they are; only a word such as "Today" is translated.
    const years = (t: typeof f) => t.timeline.map((x) => [/^\d/.test(x.year) ? x.year : "word", x.emoji, x.photo]);
    expect([f.costOfLiving.usd, f.population.source, years(f)]).toEqual([cityFacts().costOfLiving.usd, cityFacts().population.source, years(cityFacts())]);
    f.timeline.forEach((x, i) => expect(x.title, x.year).not.toBe(cityFacts().timeline[i].title));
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
    expect(shape(g.gettingAround.sections)).toEqual(shape(e.gettingAround.sections));
    expect(g.gettingAround.quick.map((q) => [q.emoji, q.href])).toEqual(e.gettingAround.quick.map((q) => [q.emoji, q.href]));
    expect(g.thingsToDo.title).not.toBe(e.thingsToDo.title);
    // The key words are in bold, as in English.
    const points = (t: typeof g) => [...t.firstTime.sections, ...t.gettingAround.sections, ...t.firstTime.when.seasons].flatMap((s) => s.points);
    const en = points(e);
    points(g).forEach((p, i) => expect(bolds(p) > 0, en[i]).toBe(bolds(en[i]) > 0));
  });
});

describe("English guides", () => {
  it("cover every spot and area", () => {
    const e = guidesText();
    for (const s of SPOTS) expect(e.spots[s.id], s.id).toBeTruthy();
    for (const slug of STAY_AREAS) expect(e.whereToStay.areas[slug], slug).toBeTruthy();
    const slugs = new Set(neighbourhoodList("almaty").map((n) => n.slug));
    for (const slug of [...STAY_AREAS, ...OTHER_AREAS]) expect(slugs.has(slug), slug).toBe(true);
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
