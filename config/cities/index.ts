import almaty from "./almaty";
import type { CityConfig } from "./schema";

/** The site's city and settings. One city per deployment. */
export const CITY: CityConfig = almaty;

/** Kept as a list for the database sync, which mirrors config into the cities table. */
export const CITIES: readonly CityConfig[] = [CITY];

export type { CityConfig, Locale } from "./schema";
