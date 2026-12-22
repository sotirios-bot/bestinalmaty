import type { MessageKey } from "@/lib/i18n/messages";

export interface NavItem {
  path: string;
  labelKey: MessageKey;
  /** Set false to hide an item without deleting it. */
  live: boolean;
}

export interface GuideItem extends NavItem {
  /** Short line under the label in the menu. */
  subKey: MessageKey;
}

/** Trip-planning guides: the "Plan your trip" menu, the homepage cards and the sitemap. */
export const GUIDES: readonly GuideItem[] = [
  { path: "/first-time", labelKey: "nav.firstTime", subKey: "nav.firstTimeSub", live: true },
  { path: "/things-to-do", labelKey: "nav.thingsToDo", subKey: "nav.thingsToDoSub", live: true },
  { path: "/day-trips", labelKey: "nav.dayTrips", subKey: "nav.dayTripsSub", live: true },
  { path: "/where-to-stay", labelKey: "nav.whereToStay", subKey: "nav.whereToStaySub", live: true },
  { path: "/getting-around", labelKey: "nav.gettingAround", subKey: "nav.gettingAroundSub", live: true },
];

export const GUIDE_PATHS = GUIDES.filter((g) => g.live).map((g) => g.path);

/** Primary navigation (after the Plan, Categories and Neighbourhoods dropdowns). */
export const PRIMARY_NAV: readonly NavItem[] = [
  { path: "/videos", labelKey: "nav.videos", live: true },
];

export const BUSINESS_CTA: NavItem = { path: "/for-business", labelKey: "nav.forBusiness", live: true };
