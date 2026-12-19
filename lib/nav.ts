import type { MessageKey } from "@/lib/i18n/messages";

export interface NavItem {
  path: string;
  labelKey: MessageKey;
  /** Set false to hide an item without deleting it. */
  live: boolean;
}

/** Primary navigation. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { path: "/map", labelKey: "nav.map", live: true },
  { path: "/n", labelKey: "nav.neighbourhoods", live: true },
  { path: "/leaderboards", labelKey: "nav.leaderboards", live: true },
  { path: "/videos", labelKey: "nav.videos", live: true },
  { path: "/about", labelKey: "nav.about", live: true },
];

export const BUSINESS_CTA: NavItem = { path: "/for-business", labelKey: "nav.forBusiness", live: true };
