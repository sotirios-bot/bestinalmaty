/**
 * GA4 events. Use `track()` from a client component. GTM loads only after
 * the visitor accepts analytics, so nothing is sent before that.
 */
export type AnalyticsEvent =
  | { event: "video_play"; video_id: string }
  | { event: "brief_send"; package: string };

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
