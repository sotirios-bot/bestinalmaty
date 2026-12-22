export interface CategoryCopy {
  /** One sentence under the H1. Unique per category; written for people first, search second. */
  subtitle: string;
  /** Meta description (aim for 120–160 characters). */
  metaDescription: string;
  /** Exactly five. Wrap key phrases of answers in **double asterisks**. */
  faqs: { q: string; a: string }[];
}

export interface NeighbourhoodSeed {
  slug: string;
  name: string;
  /** Approximate centre. */
  lng: number;
  lat: number;
  /** One sentence shown under the neighbourhood page heading. */
  note: string;
  /** Shown first in the Neighbourhoods menu, with its tagline. */
  popular?: boolean;
  /** Short line in the menu, e.g. "Where most tourists stay". */
  tagline?: string;
  /** Who the area suits, e.g. "First-time visitors, walking, nightlife". */
  bestFor: string;
}

/** The "About Almaty" card on the homepage. Every figure carries its source. */
export interface CityFacts {
  population: { value: string; asOf: string; source: string };
  area: { value: string; source: string };
  /** Typical monthly spend for one person, in US dollars, with its source. */
  costOfLiving: { usd: number; note: string; sourceLabel: string; source: string };
  /** Short "languages spoken" line. */
  languages: { value: string; note: string };
  /** Three short paragraphs. Plain text. */
  history: { title: string; text: string }[];
}

export interface UsefulLink {
  name: string;
  url: string;
  note?: string;
}

/** The homepage "Useful information" section. Facts only; prices carry their source. */
export interface UsefulInfo {
  sections: {
    key: string;
    title: string;
    /** Short bullet points. */
    points: string[];
    links?: UsefulLink[];
    /** Small illustration shown with the section. */
    image?: "plug";
    /** Small print, e.g. where a figure comes from. */
    source?: { label: string; url: string };
  }[];
}

/** A curated area's text in one language (keyed by slug in translation files). */
export interface NeighbourhoodText {
  name: string;
  note: string;
  tagline?: string;
  bestFor: string;
}

/**
 * Everything editorial in one language other than English. Same shapes as the
 * English files; links, numbers and slugs stay as they are.
 */
export interface ContentTranslation {
  categories: Record<string, CategoryCopy>;
  neighbourhoods: Record<string, NeighbourhoodText>;
  useful: UsefulInfo;
  facts: CityFacts;
}

// ─── Trip-planning guides ───────────────────────────────────────────────

export interface Source {
  label: string;
  url: string;
}

/**
 * A sight or day trip: the facts that don't change with the language.
 * Coordinates come from an official source (listed in `sources`) unless a
 * comment on the entry says otherwise; without them, directions search for
 * `query` instead.
 */
export interface SpotData {
  id: string;
  kind: "city" | "mountains" | "trip";
  lat?: number;
  lng?: number;
  /** English search text for maps and tour sites, e.g. "Charyn Canyon". */
  query: string;
  /** Our neighbourhood page for the area around it. */
  area?: string;
  /** Official website, checked. */
  website?: string;
  sources: Source[];
}

/** A spot's text in one language. */
export interface SpotText {
  name: string;
  /** Shorter name for the map label, when `name` is long. */
  short?: string;
  /** One or two sentences. */
  summary: string;
  /** Short, checkable facts and tips. */
  points: string[];
  /** Day trips: distance, season, tickets… as label/value rows. */
  facts?: { label: string; value: string }[];
}

/** A section of the First-time or Getting around page. Its links and sources are in SECTION_EXTRAS (guides.ts), by id. */
export interface GuideSection {
  id: string;
  title: string;
  lead?: string;
  points: string[];
}

export interface PageIntro {
  title: string;
  /** <title>, under 60 characters. */
  metaTitle: string;
  /** 120–160 characters. */
  metaDescription: string;
  lead: string;
}

export interface Season {
  id: string;
  name: string;
  /** e.g. "June to August". */
  months: string;
  points: string[];
}

export interface AreaText {
  /** One line shown on the map and the card. */
  comment: string;
  pros: string[];
  cons: string[];
}

/** All guide-page text in one language. */
export interface GuidesText {
  spots: Record<string, SpotText>;
  thingsToDo: PageIntro & { groups: Record<SpotData["kind"], string> };
  dayTrips: PageIntro & { howTitle: string; howPoints: string[] };
  firstTime: PageIntro & {
    sections: GuideSection[];
    when: { title: string; lead: string; seasons: Season[]; climateTitle: string; climateNote: string; month: string; high: string; low: string; rain: string };
    phrases: { title: string; lead: string; meaning: string; kazakh: string; russian: string; meanings: string[] };
  };
  whereToStay: PageIntro & { mapTitle: string; areasTitle: string; areas: Record<string, AreaText> };
  gettingAround: PageIntro & { sections: GuideSection[] };
}
