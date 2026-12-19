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
