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
  whatsapp: "77754227619", // Our WhatsApp number, digits only: +7 775 422 76 19
  timezone: "Asia/Almaty",
  // Golden Square, the old centre where most visitors stay.
  map: { center: [76.946, 43.25], zoom: 14 },
  bounds: [76.7, 43.05, 77.2, 43.45],
  brandColor: "#FEC50C",
  accentColor: "#0B1F33",
  channelName: "Best in Kazakhstan",
  channelHandle: "@Bestinkz",
  youtubeChannelId: "UCK4EnudP5S-q_ckj2OJONHQ", // Best in Kazakhstan (@bestinkz): its public feed fills the video sections
  social: { youtube: "https://www.youtube.com/@bestinkz", tiktok: "https://www.tiktok.com/@bestinkz", beehiiv: null, instagram: null }, // beehiiv, instagram: TBD
  // The owner, as on xyzlab.com (company line in its footer, UEN in its terms).
  legalEntity: {
    name: "XYZ Lab Pte. Ltd.",
    registration: "UEN 202210553G",
    address: "160 Robinson Road, #14-04, Singapore Business Federation Center, Singapore 068914",
    url: "https://xyzlab.com",
    email: "hello@xyzlab.com",
  },
  partner: { name: "Mytheon Technologies", url: "https://www.mytheon.co/" },
  legalDraft: true,
  gtmId: "GTM-5FFWMCJL", // Google Tag Manager: loads on every page unless the visitor turned analytics off
  ga4Id: null, // TBD
});
