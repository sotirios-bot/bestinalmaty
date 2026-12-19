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
  /** One sentence shown on the neighbourhood page. */
  note: string;
}
