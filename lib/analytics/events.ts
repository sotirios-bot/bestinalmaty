/**
 * GA4 event names (brief section 16). Use `track()` from a client component;
 * `purchase` is sent server-side through the Measurement Protocol (M7).
 */
export type AnalyticsEvent =
  | { event: "map_interact"; action: "open" | "skip_flyover" | "microdistrict_click"; neighbourhood?: string }
  | { event: "filter_category"; category: string }
  | { event: "search"; search_term: string }
  | { event: "view_listing"; listing_id: string; category: string }
  | { event: "vote_start" | "vote_cast"; target_type: "listing" | "neighbourhood"; target_id: string; value?: 1 | -1 }
  | { event: "subscribe_start" | "subscribe_verified" }
  | { event: "compare_view"; compare_type: "places" | "neighbourhoods"; ids: string }
  | { event: "video_play"; video_id: string }
  | { event: "click_contact"; listing_id: string; contact_type: "phone" | "website" | "whatsapp" | "social" }
  | { event: "biz_landing_cta"; cta: string }
  | { event: "listing_wizard_step"; step: number; plan?: "free" | "paid" }
  | { event: "claim_start" | "claim_verified"; listing_id: string }
  | { event: "begin_checkout"; listing_id: string; value: number; currency: "KZT" };

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** Pushes to the GTM dataLayer. Safe before consent: GTM isn't loaded, so nothing leaves the browser. */
export function track(payload: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  (window.dataLayer ??= []).push(payload);
}
