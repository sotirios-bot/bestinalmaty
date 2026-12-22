import { defineCity } from "./schema";

/**
 * Best in Almaty. Values marked TBD are null until the owner supplies them
 * (see docs/OPEN_ITEMS.md). Map camera values are first estimates, tuned in M2.
 */
export default defineCity({
  slug: "almaty",
  name: "Almaty",
  localNames: { ru: "Алматы", zh: "阿拉木图", kk: "Алматы" },
  brandName: "Best in Almaty",
  domain: "bestinalmaty.com",
  aliases: ["www.bestinalmaty.com"],
  defaultLocale: "en",
  // English at the root; Russian at /ru and Simplified Chinese at /zh (same slugs).
  locales: ["en", "ru", "zh"],
  currency: "KZT",
  paidPriceKZT: null, // TBD by the owner
  timezone: "Asia/Almaty",
  // Golden Square, the old centre where most visitors stay.
  map: { center: [76.946, 43.25], zoom: 14 },
  bounds: [76.7, 43.05, 77.2, 43.45],
  categories: [
    "hotels",
    "hostels",
    "cafes",
    "restaurants",
    "malls",
    "coworking",
    "nightlife", // kept by the owner (no alcohol content)
    "mountain",
    "spa",
    "attractions",
  ],
  brandColor: "#FEC50C",
  accentColor: "#0B1F33",
  /** Channel ID (UC…) or @handle. */
  youtubeChannelId: "@bestinkz",
  shortsMaxSeconds: 180, // Shorts can be up to 3 min; confirm with owner
  social: { youtube: "https://www.youtube.com/@bestinkz", tiktok: "https://www.tiktok.com/@bestinkz", beehiiv: null, instagram: null }, // beehiiv, instagram: TBD
  contactEmail: null, // TBD
  legalEntity: {
    name: "MYTHEON TECHNOLOGIES LLP",
    address: "133/1 Gagarin Avenue, Almaty, Kazakhstan",
  },
  legalDraft: true,
  gtmId: null, // TBD
  ga4Id: null, // TBD
});
