// Template used by `pnpm new-city`. Tokens in double underscores are replaced.
// After generating: fill the TBD values, add data/__SLUG__/*.geojson, register
// the city in config/cities/index.ts (done by the script) and follow docs/NEW_CITY.md.
import { defineCity } from "./schema";

export default defineCity({
  slug: "__SLUG__",
  name: "__NAME__",
  brandName: "Best in __NAME__",
  domain: "__DOMAIN__",
  aliases: ["www.__DOMAIN__"],
  defaultLocale: "en",
  locales: ["en"],
  currency: "KZT",
  paidPriceKZT: null,
  timezone: "__TIMEZONE__",
  map: {
    center: [__LNG__, __LAT__],
    zoom: 11.5,
    pitch: 55,
    bearing: 0,
    flyoverFrom: { center: [__LNG__, __LAT__], zoom: 9.5, pitch: 70, bearing: 0 },
  },
  bounds: [__WEST__, __SOUTH__, __EAST__, __NORTH__],
  districtsGeoJSON: "data/__SLUG__/districts.geojson",
  neighbourhoodsGeoJSON: "data/__SLUG__/neighbourhoods.geojson",
  categories: ["hotels", "hostels", "cafes", "restaurants", "malls", "coworking", "mountain", "spa", "attractions"],
  brandColor: "#FEC50C",
  accentColor: "#0B1F33",
  youtubeChannelId: null,
  shortsMaxSeconds: 180,
  beehiivPublicationId: null,
  social: { youtube: null, tiktok: null, beehiiv: null, instagram: null },
  contactEmail: null,
  legalEntity: {
    name: "MYTHEON TECHNOLOGIES LLP",
    address: "133/1 Gagarin Avenue, Almaty, Kazakhstan",
  },
  legalDraft: true,
  gtmId: null,
  ga4Id: null,
});
