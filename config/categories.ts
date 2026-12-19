/**
 * Master list of categories. Cities turn categories on in their config
 * (initial set); at runtime the `city_categories` table is the source of
 * truth so admins can toggle them without a deploy.
 *
 * Labels are i18n keys, never literal copy.
 */
export const CATEGORY_KEYS = [
  "hotels",
  "hostels",
  "cafes",
  "restaurants",
  "malls",
  "coworking",
  "nightlife",
  "mountain",
  "spa",
  "attractions",
  "other",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export interface CategoryDefinition {
  key: CategoryKey;
  /** Key in messages/<locale>.json under `categories.` */
  labelKey: `categories.${CategoryKey}`;
  /** Default schema.org type for JSON-LD (refined per listing in M8). */
  schemaType: string;
  sort: number;
}

export const CATEGORIES: readonly CategoryDefinition[] = [
  { key: "hotels", labelKey: "categories.hotels", schemaType: "Hotel", sort: 10 },
  { key: "hostels", labelKey: "categories.hostels", schemaType: "Hostel", sort: 20 },
  { key: "cafes", labelKey: "categories.cafes", schemaType: "CafeOrCoffeeShop", sort: 30 },
  { key: "restaurants", labelKey: "categories.restaurants", schemaType: "Restaurant", sort: 40 },
  { key: "malls", labelKey: "categories.malls", schemaType: "ShoppingCenter", sort: 50 },
  { key: "coworking", labelKey: "categories.coworking", schemaType: "LocalBusiness", sort: 60 },
  // Pending owner decision (docs/OPEN_ITEMS.md). No alcohol content allowed.
  { key: "nightlife", labelKey: "categories.nightlife", schemaType: "NightClub", sort: 70 },
  { key: "mountain", labelKey: "categories.mountain", schemaType: "SkiResort", sort: 80 },
  { key: "spa", labelKey: "categories.spa", schemaType: "DaySpa", sort: 90 },
  { key: "attractions", labelKey: "categories.attractions", schemaType: "TouristAttraction", sort: 100 },
  // Owner typed their own category in /list. Never enabled for a city, so these
  // listings stay out of public pages until an admin files them properly.
  { key: "other", labelKey: "categories.other", schemaType: "LocalBusiness", sort: 999 },
];
