import { defineCity } from "./schema";

/**
 * Best in Almaty. Values marked TBD are null until the owner supplies them
 * (see docs/OPEN_ITEMS.md). Map camera values are first estimates, tuned in M2.
 */
export default defineCity({
  slug: "almaty",
  name: "Almaty",
  brandName: "Best in Almaty",
  domain: "bestinalmaty.com",
  aliases: ["www.bestinalmaty.com"],
  defaultLocale: "en",
  locales: ["en"], // later: ["en", "ru"]
  currency: "KZT",
  paidPriceKZT: null, // TBD by the owner
  timezone: "Asia/Almaty",
  map: {
    center: [76.9286, 43.2389],
    zoom: 11.6,
    pitch: 55,
    bearing: -15,
    flyoverFrom: { center: [77.08, 43.06], zoom: 10.8, pitch: 78, bearing: -10 },
  },
  bounds: [76.7, 43.05, 77.2, 43.45],
  districtsGeoJSON: "data/almaty/districts.geojson",
  neighbourhoodsGeoJSON: "data/almaty/neighbourhoods.geojson",
  categories: [
    "hotels",
    "hostels",
    "cafes",
    "restaurants",
    "malls",
    "coworking",
    "nightlife", // pending owner confirmation
    "mountain",
    "spa",
    "attractions",
  ],
  brandColor: "#FEC50C",
  accentColor: "#0B1F33",
  /** Channel ID (UC…) or @handle. */
  youtubeChannelId: "@bestinkz",
  shortsMaxSeconds: 180, // Shorts can be up to 3 min; confirm with owner
  beehiivPublicationId: null, // TBD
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
