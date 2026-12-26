/**
 * GA4 events. Use `track()` from a client component. GTM loads on every page
 * unless the visitor turned analytics off on the Privacy page.
 */
export type AnalyticsEvent =
  | { event: "video_play"; video_id: string }
  | { event: "brief_send"; package: string };

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** Pushes to the GTM dataLayer. Safe with analytics off: GTM isn't loaded, so nothing leaves the browser. */
export function track(payload: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  (window.dataLayer ??= []).push(payload);
}
