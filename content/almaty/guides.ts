import type { Source, SpotData } from "@/content/types";
import type { MessageKey } from "@/lib/i18n/messages";

/**
 * Facts behind the trip-planning guides that don't change with the language:
 * coordinates, official sites and sources. Coordinates are the ones on each
 * place's page at visitalmaty.kz (the Almaty Tourism Bureau's site) unless a
 * comment says otherwise. Text for each language lives in guides-text.ts
 * (English) and ru/, zh/.
 *
 * House rules: checkable facts only, each with its source. No prices.
 * Where sources disagree, the text says so or uses the safer wording.
 */

/** When the facts on the guide pages were last checked against their sources. */
export const GUIDES_CHECKED = "2026-12";

/** Source labels are publisher names, which read the same in every language. */
const va = (path: string): Source => ({ label: "visitalmaty.kz", url: `https://visitalmaty.kz/${path}` });
const qz = (path: string): Source => ({ label: "Qazinform", url: `https://qazinform.com/news/${path}` });
const gov = (path: string): Source => ({ label: "gov.kz", url: `https://www.gov.kz/${path}` });

/** Official documents used by several entries. */
export const DOCS = {
  /** "Kazakhstan tourism", updated 29 Oct 2021. */
  tourism2021: gov("article/7442?lang=en"),
  /** "Tourism", updated 20 Jun 2025. */
  tourism2025: gov("article/63300?lang=en"),
  /** "The true nature of Kazakhstan", updated 18 Jun 2025. */
  nature: gov("article/64579?lang=en"),
  /** "Kazakhstan's Top 10 Destinations", 2021. */
  top10: gov("uploads/2021/2/12/dce006bd98b171df4e1ef7de782e914d_original.12651938.pdf"),
  /** Guidebook chapter on south-east Kazakhstan, Jan 2025 (in Russian). */
  guidebook: gov("uploads/2025/1/24/ea72d8e888236aaafa2bcdded028d28f_original.66547176.pdf"),
  /** Almaty General Plan update, vol. 2, 2025 (in Russian). */
  genplan: gov("uploads/2026/1/8/06e6ca78860e87f9c5d432b00c0207cb_original.10016245.pdf"),
  /** Almaty General Plan, transport volume, 2025 (in Russian). */
  transport: gov("uploads/2026/3/20/b4d7517cc6f2974e6df5d0fcd93cec3b_original.4298944.pdf"),
  /** Forestry Committee: national parks FAQ (in Russian). */
  parkFees: gov("org/forest/activities/19736?parentId=3812&lang=ru"),
  /** Forestry Committee: rules for visiting protected areas (in Russian). */
  parkRules: gov("org/forest/activities/19734?parentId=3812&lang=ru"),
  /** Visit Almaty "Plan your trip", updated 6 Aug 2026 (in Russian). */
  plan: va("splanirovat-poezdku/"),
} satisfies Record<string, Source>;

export const SPOTS: SpotData[] = [
  // ── In the city ──
  { id: "panfilov-park", kind: "city", lat: 43.258708, lng: 76.952897, query: "Ascension Cathedral, Panfilov Park, Almaty", area: "panfilov-park", sources: [va("activity/svyato-voznesenskij-kafedralnyj-sobor/"), va("activity/park-im-28-gvardejczev-panfilovczev/")] },
  { id: "green-bazaar", kind: "city", query: "Green Bazaar, Almaty", area: "green-bazaar", sources: [va("activity/zelyonyj-bazar/")] },
  { id: "arbat", kind: "city", lat: 43.261629, lng: 76.94068, query: "Arbat, Zhibek Zholy Street, Almaty", area: "arbat", sources: [va("activity/arbat-almaty/")] },
  { id: "kok-tobe", kind: "city", lat: 43.234048, lng: 76.975698, query: "Kok-Tobe, Almaty", area: "kok-tobe", sources: [va("activity/telebashnya-kok-tobe/"), DOCS.top10, DOCS.tourism2025] },
  { id: "republic-square", kind: "city", lat: 43.238525, lng: 76.945611, query: "Independence Monument, Republic Square, Almaty", area: "republic-square", sources: [va("activity/monument-nezavisimosti/")] },
  { id: "central-museum", kind: "city", lat: 43.235866, lng: 76.950332, query: "Central State Museum of Kazakhstan, Almaty", area: "republic-square", sources: [va("activity/naczionalnyj-czentralnyj-muzej-rk/")] },
  { id: "kasteyev-museum", kind: "city", lat: 43.233785, lng: 76.919177, query: "Kasteyev State Museum of Arts, Almaty", sources: [va("activity/gosudarstvennyj-muzej-iskusstv-rk-im-kasteeva/")] },
  { id: "almaty-museum-of-arts", kind: "city", query: "Almaty Museum of Arts, 28 Al-Farabi Avenue, Almaty", area: "esentai", sources: [va("activity/almaty-museum-of-arts/")] },
  { id: "opera-theatre", kind: "city", lat: 43.249284, lng: 76.945701, query: "Abay Opera and Ballet Theatre, Almaty", area: "golden-square", sources: [va("activity/kazahskij-naczionalnyj-teatr-opery-i-baleta-im-abaya/")] },
  { id: "central-mosque", kind: "city", lat: 43.268135, lng: 76.952984, query: "Central Mosque, Almaty", area: "green-bazaar", sources: [va("activity/czentralnaya-mechet-almaty/")] },
  { id: "central-park", kind: "city", lat: 43.261275, lng: 76.965209, query: "Central Park, Almaty", area: "central-park", sources: [va("activity/czentralnyj-park-otdyha-almaty/")] },
  { id: "first-presidents-park", kind: "city", lat: 43.193741, lng: 76.886663, query: "First President's Park, Almaty", area: "first-presidents-park", sources: [va("activity/park-pervogo-prezidenta-respubliki-kazahstan/")] },

  // ── In the mountains, close to the city ──
  {
    id: "medeu",
    kind: "mountains",
    lat: 43.157903,
    lng: 77.05648,
    query: "Medeu, Almaty",
    area: "medeu",
    sources: [
      va("activity/medeo/"),
      DOCS.top10,
      qz("almatys-medeu-skating-rink-to-close-for-two-year-long-renovation-0384c6"),
      qz("rebirth-of-medeu-how-almaty-is-restoring-worlds-highest-ice-rink-eb2a55"),
      gov("org/almaty/press/news/details/873024?lang=ru"),
    ],
  },
  // The resort's base (Shymbulak Resort Hotel on visitalmaty.kz), where the road and the gondola arrive.
  {
    id: "shymbulak",
    kind: "mountains",
    lat: 43.128621,
    lng: 77.081988,
    query: "Shymbulak Mountain Resort, Almaty",
    area: "shymbulak",
    // The resort's site, as listed in the 2025 gov.kz guidebook.
    website: "https://shymbulak.com",
    sources: [
      va("activity/shymbulak/"),
      qz("shymbulak-sets-guinness-record-as-world-s-highest-slope-for-night-skiing_a4049905"),
      qz("shymbulak-named-most-popular-cis-ski-resort-for-winter-holidays_a4016853"),
      gov("org/almaty/press/news/details/676411?lang=ru"),
      DOCS.guidebook,
    ],
  },
  { id: "kok-zhailau", kind: "mountains", lat: 43.142933, lng: 77.004105, query: "Kok-Zhailau, Almaty", sources: [va("activity/kok-zhajlyau/")] },

  // ── Day trips ──
  { id: "big-almaty-lake", kind: "trip", lat: 43.056787, lng: 76.98508, query: "Big Almaty Lake", sources: [va("activity/bolshoe-almatinskoe-ozero/"), DOCS.genplan, DOCS.tourism2021, DOCS.tourism2025, DOCS.parkFees] },
  { id: "charyn", kind: "trip", lat: 43.359789, lng: 79.050017, query: "Charyn Canyon", sources: [va("activity/charynskij-kanon/"), DOCS.tourism2021, DOCS.tourism2025, DOCS.parkFees] },
  // The lower lake, where the road ends (visitalmaty.kz's point is the middle lake, a hike further on).
  // From wildticketasia.com; it matches the official distances (about 6 km to the middle lake, 12 km west of Kaindy).
  {
    id: "kolsai",
    kind: "trip",
    lat: 42.98361,
    lng: 78.32396,
    query: "Kolsai Lakes",
    sources: [va("activity/kolsajskie-ozera/"), DOCS.tourism2025, qz("five-incredible-destinations-for-summer-travel-in-kazakhstan_a3938132"), DOCS.guidebook],
  },
  { id: "kaindy", kind: "trip", lat: 42.986413, lng: 78.46451, query: "Kaindy Lake", sources: [va("activity/ozero-kaindy/"), DOCS.tourism2021, DOCS.tourism2025] },
  { id: "issyk", kind: "trip", lat: 43.254821, lng: 77.484445, query: "Issyk Lake, Kazakhstan", sources: [va("activity/ozero-issyk/"), DOCS.tourism2021] },
  // On the Ili River, not the UNESCO petroglyph site (Tanbaly, near Karabastau). Coordinates from the 2025 gov.kz guidebook.
  {
    id: "tamgaly-tas",
    kind: "trip",
    lat: 44.061312,
    lng: 76.996203,
    query: "Tamgaly-Tas, Kazakhstan",
    sources: [DOCS.guidebook, DOCS.top10, qz("tamgaly-tas-petroglyphs-kazakhstans-ancient-canvas-35012d")],
  },
  // The pin is the Singing Dune.
  {
    id: "altyn-emel",
    kind: "trip",
    lat: 43.929245,
    lng: 78.563472,
    query: "Altyn-Emel National Park",
    sources: [
      va("activity/naczionalnyj-park-altyn-emel/"),
      va("activity/poyushhij-barhan-altyn-emel/"),
      va("activity/gory-aktau-altyn-emel/"),
      DOCS.nature,
      DOCS.guidebook,
      qz("top-6-must-visit-destinations-in-zhetysu-this-summer-1610ae"),
      gov("org/forest/activities/3812?lang=kk"),
    ],
  },
];

export const spotById = (id: string) => SPOTS.find((s) => s.id === id);

/** The areas on the Where to stay page, in order (slugs from neighbourhoods.ts). */
export const STAY_AREAS = ["golden-square", "arbat", "panfilov-park", "esentai", "samal", "medeu", "airport"];

export interface BookingPlatform {
  key: string;
  name: string;
  /** The platform's search for a trip, or its Almaty page where no search link could be checked. Plain links, no affiliate code. */
  url: (query: string) => string;
  /** Show only on these language versions (platforms in one language). */
  languages?: ("en" | "ru" | "zh" | "kk")[];
}

const q = encodeURIComponent;

/**
 * Tour sites linked from every day trip. Search links where the format is
 * documented (GetYourGuide, Viator, Tripadvisor); otherwise the site's Almaty
 * page. Affiliate programmes are an owner decision (docs/OPEN_ITEMS.md).
 */
export const BOOKING_PLATFORMS: BookingPlatform[] = [
  { key: "getyourguide", name: "GetYourGuide", url: (s) => `https://www.getyourguide.com/s/?q=${q(s)}` },
  { key: "viator", name: "Viator", url: (s) => `https://www.viator.com/searchResults/all?text=${q(s)}` },
  { key: "tripadvisor", name: "Tripadvisor", url: (s) => `https://www.tripadvisor.com/Search?q=${q(s)}` },
  { key: "klook", name: "Klook", url: () => "https://www.klook.com/destination/c4642-almaty/" },
  { key: "trip", name: "Trip.com", url: () => "https://www.trip.com/things-to-do/almaty-21387/" },
  { key: "tripster", name: "Tripster", url: () => "https://experience.tripster.ru/experience/Almaty/", languages: ["ru"] },
  { key: "sputnik8", name: "Sputnik8", url: () => "https://www.sputnik8.com/ru/almaty", languages: ["ru"] },
];

/** A link under a guide section: a brand or site name, or a message key for one that needs translating. */
export type SectionLink = { url: string } & ({ name: string } | { label: MessageKey });

const MFA_VISAS = "https://www.gov.kz/org/mfa/press/article/details/6764?lang=en";
const AIRPORT_SOURCES = [
  gov("org/almaty/press/news/details/782791?lang=ru"),
  qz("new-terminal-at-almaty-airport-to-handle-international-flights-8542f3"),
  gov("org/transport/press/news/details/1329729?lang=ru"),
  DOCS.plan,
];
const SHYMBULAK_SOURCES = [
  gov("org/almaty/press/news/details/676411?lang=ru"),
  qz("shymbulak-named-most-popular-cis-ski-resort-for-winter-holidays_a4016853"),
  qz("shymbulak-sets-guinness-record-as-world-s-highest-slope-for-night-skiing_a4049905"),
];

/**
 * Links and sources for the sections of the First-time and Getting around
 * pages, by section id. They are the same in every language, so the text
 * files only hold the words.
 */
export const SECTION_EXTRAS: Record<string, { links?: SectionLink[]; sources?: Source[] }> = {
  // ── First-time visitors ──
  visas: {
    links: [
      { label: "guide.visaTable", url: MFA_VISAS },
      { name: "QazETA", url: "https://qazeta.kz" },
    ],
    sources: [
      gov("org/mfa/press/article/details/6764?lang=en"),
      gov("org/migration/press/news/details/494569?lang=ru"),
      gov("org/mfa/press/news/details/650585?lang=ru"),
      gov("org/mfa-london/press/article/details/7002?lang=en"),
      gov("org/mfa/press/news/details/1341399?lang=en"),
      gov("org/mfa-frankfurt/press/news/details/1327269?lang=ru"),
      gov("org/mfa-dubai/press/article/details/223702?lang=en"),
      gov("org/mfa/press/article/details/6717?lang=ru"),
    ],
  },
  arrival: { sources: AIRPORT_SOURCES },
  money: { sources: [gov("org/mti/press/news/details/849375?lang=ru")] },
  phone: {
    links: [
      { name: "2GIS", url: "https://2gis.kz/almaty" },
      { name: "Yandex Go", url: "https://taxi.yandex.kz" },
      { name: "inDrive", url: "https://indrive.com" },
      { name: "Onay", url: "https://onay.kz" },
    ],
    sources: [gov("org/almaty/press/news/details/873024?lang=ru")],
  },
  // The emergency numbers are in the footer of every visitalmaty.kz page.
  safety: { sources: [DOCS.plan] },
  time: { sources: [gov("org/mti/press/news/details/688998?lang=ru"), gov("org/enbek/documents/details/1034069?lang=ru")] },

  // ── Getting around ──
  metro: { sources: [gov("org/almaty/press/news/details/1340509?lang=ru")] },
  buses: {
    links: [
      { name: "Onay", url: "https://onay.kz" },
      { name: "2GIS", url: "https://2gis.kz/almaty" },
    ],
    sources: [gov("org/almaty/press/news/details/819965?lang=ru"), gov("org/almaty/activities/7200?lang=ru"), DOCS.plan, gov("org/almaty/press/news/details/873024?lang=ru")],
  },
  taxis: {
    links: [
      { name: "Yandex Go", url: "https://taxi.yandex.kz" },
      { name: "inDrive", url: "https://indrive.com" },
    ],
    sources: [DOCS.plan],
  },
  "cable-cars": {
    links: [{ name: "shymbulak.com", url: "https://shymbulak.com" }],
    sources: [DOCS.top10, DOCS.guidebook, ...SHYMBULAK_SOURCES],
  },
  airport: { sources: [...AIRPORT_SOURCES, qz("almaty-prepares-for-first-lrt-line-and-subway-link-to-airport-5db344")] },
  trains: {
    links: [{ name: "bilet.railways.kz", url: "https://bilet.railways.kz" }],
    sources: [DOCS.transport, qz("almaty-1-railway-station-upgraded-to-serve-10000-passengers-daily-58f00e"), gov("org/transport/press/news/details/1327664?lang=ru")],
  },
};

/** Sources for the seasons on the First-time page (the climate table has its own). */
export const SEASON_SOURCES: Source[] = [
  DOCS.genplan,
  DOCS.tourism2025,
  qz("shymbulak-named-most-popular-cis-ski-resort-for-winter-holidays_a4016853"),
  gov("org/almaty/press/news/details/676411?lang=ru"),
  qz("rebirth-of-medeu-how-almaty-is-restoring-worlds-highest-ice-rink-eb2a55"),
];

/** Useful phrases: Kazakh and Russian, with a simple Latin spelling. The meaning is translated per language. */
export const PHRASES: { kk: string; kkLatin: string; ru: string; ruLatin: string }[] = [
  { kk: "Сәлеметсіз бе", kkLatin: "Salemetsiz be", ru: "Здравствуйте", ruLatin: "Zdravstvuyte" },
  { kk: "Рақмет", kkLatin: "Rakhmet", ru: "Спасибо", ruLatin: "Spasibo" },
  { kk: "Иә / Жоқ", kkLatin: "Iya / Zhok", ru: "Да / Нет", ruLatin: "Da / Net" },
  { kk: "Кешіріңіз", kkLatin: "Keshiriniz", ru: "Извините", ruLatin: "Izvinite" },
  { kk: "Қанша тұрады?", kkLatin: "Kansha turady?", ru: "Сколько стоит?", ruLatin: "Skolko stoit?" },
  { kk: "… қайда?", kkLatin: "… kaida?", ru: "Где …?", ruLatin: "Gde …?" },
  { kk: "Түсінбеймін", kkLatin: "Tusinbeimin", ru: "Я не понимаю", ruLatin: "Ya ne ponimayu" },
  { kk: "Сау болыңыз", kkLatin: "Sau bolynyz", ru: "До свидания", ruLatin: "Do svidaniya" },
];

/**
 * Long-term monthly averages for the city, as printed in the Almaty General
 * Plan update (2025), tables 2 and 5. Its figures come from the climate
 * handbooks (1968, 1980) and SNiP RK 2.04-01-2001 for the Almaty stations.
 * Shown rounded to whole degrees.
 */
export const CLIMATE = {
  high: [-2.3, 0.5, 8.7, 17.4, 23.1, 28.2, 30.6, 30.3, 25.5, 17.4, 6.7, -0.4],
  low: [-10.4, -9.0, -1.9, 5.0, 10.1, 14.1, 15.9, 14.9, 9.8, 3.6, -1.6, -8.5],
  rainMm: [29, 32, 62, 71, 75, 51, 27, 22, 18, 37, 46, 39],
  source: DOCS.genplan,
};
