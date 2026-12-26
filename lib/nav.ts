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
  emoji: string;
}

/** Trip-planning guides: the Guides menu, the homepage tiles and the sitemap. */
export const GUIDES: readonly GuideItem[] = [
  { path: "/first-time", emoji: "🧭", labelKey: "nav.firstTime", subKey: "nav.firstTimeSub", live: true },
  { path: "/visa", emoji: "🛂", labelKey: "nav.visa", subKey: "nav.visaSub", live: true },
  { path: "/phrases", emoji: "💬", labelKey: "nav.phrases", subKey: "nav.phrasesSub", live: true },
  { path: "/things-to-do", emoji: "🎡", labelKey: "nav.thingsToDo", subKey: "nav.thingsToDoSub", live: true },
  { path: "/day-trips", emoji: "🏔️", labelKey: "nav.dayTrips", subKey: "nav.dayTripsSub", live: true },
  { path: "/where-to-stay", emoji: "🛏️", labelKey: "nav.whereToStay", subKey: "nav.whereToStaySub", live: true },
  { path: "/getting-around", emoji: "🚇", labelKey: "nav.gettingAround", subKey: "nav.gettingAroundSub", live: true },
];

export const GUIDE_PATHS = GUIDES.filter((g) => g.live).map((g) => g.path);

/** Primary navigation, after the Guides menu. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { path: "/videos", labelKey: "nav.videos", live: true },
];

export const BUSINESS_CTA: NavItem = { path: "/for-business", labelKey: "nav.forBusiness", live: true };

/** The channel page with YouTube's "Subscribe?" prompt open. */
export function subscribeUrl(channel: string | null): string | null {
  return channel ? `${channel}?sub_confirmation=1` : null;
}
