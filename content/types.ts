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
  /** Short history. Wrap key points in **double asterisks**. */
  history: string[];
}
