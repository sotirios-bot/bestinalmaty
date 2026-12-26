import { defineCity } from "./schema";

/**
 * Best in Almaty. Values marked TBD are null until the owner supplies them
 * (see docs/OPEN_ITEMS.md).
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
  whatsapp: null, // TBD by the owner: our WhatsApp number, digits only
  timezone: "Asia/Almaty",
  // Golden Square, the old centre where most visitors stay.
  map: { center: [76.946, 43.25], zoom: 14 },
  bounds: [76.7, 43.05, 77.2, 43.45],
  brandColor: "#FEC50C",
  accentColor: "#0B1F33",
  channelName: "Best in Kazakhstan",
  youtubeChannelId: "UCK4EnudP5S-q_ckj2OJONHQ", // Best in Kazakhstan (@bestinkz): its public feed fills the video sections
  social: { youtube: "https://www.youtube.com/@bestinkz", tiktok: "https://www.tiktok.com/@bestinkz", beehiiv: null, instagram: null }, // beehiiv, instagram: TBD
  legalEntity: {
    name: "MYTHEON TECHNOLOGIES LLP",
    address: "133/1 Gagarin Avenue, Almaty, Kazakhstan",
  },
  legalDraft: true,
  gtmId: "GTM-5FFWMCJL", // Google Tag Manager: loads on every page once the visitor accepts analytics
  ga4Id: null, // TBD
});
