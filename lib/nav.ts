import type { MessageKey } from "@/lib/i18n/messages";

export interface NavItem {
  path: string;
  labelKey: MessageKey;
  /** Hidden until the milestone that builds the page ships. */
  live: boolean;
}

/** Primary navigation. Flip `live` as each milestone lands. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { path: "/map", labelKey: "nav.map", live: false }, // M2
  { path: "/n", labelKey: "nav.neighbourhoods", live: false }, // M2
  { path: "/leaderboards", labelKey: "nav.leaderboards", live: false }, // M4
  { path: "/videos", labelKey: "nav.videos", live: false }, // M5
  { path: "/about", labelKey: "nav.about", live: true },
];

export const BUSINESS_CTA: NavItem = { path: "/for-business", labelKey: "nav.forBusiness", live: false }; // M6
