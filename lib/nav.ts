import type { MessageKey } from "@/lib/i18n/messages";

export interface NavItem {
  path: string;
  labelKey: MessageKey;
  /** Set false to hide an item without deleting it. */
  live: boolean;
}

/** Primary navigation (after the Categories and Neighbourhoods dropdowns). */
export const PRIMARY_NAV: readonly NavItem[] = [
  { path: "/leaderboards", labelKey: "nav.leaderboards", live: true },
  { path: "/videos", labelKey: "nav.videos", live: true },
];

export const BUSINESS_CTA: NavItem = { path: "/for-business", labelKey: "nav.forBusiness", live: true };
