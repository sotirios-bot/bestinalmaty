# Analytics and consent

## How consent works

1. An inline script in `<head>` (`lib/analytics/gtm-snippet.ts`) sets Google Consent Mode v2 defaults to **denied** for every signal, before anything else runs.
2. **Google Tag Manager is not loaded at all until the visitor accepts analytics.** This is stricter than GTM's own "basic" mode: nothing is requested from Google before consent.
3. The banner (`components/consent/ConsentBanner.tsx`) gives "Essential only" and "Accept analytics" equal weight. The choice is stored in the essential cookie `bia_consent` (180 days, versioned by `CONSENT_VERSION`).
4. On accept: `gtag('consent','update',{analytics_storage:'granted'})`, then GTM loads. Advertising signals are always denied.
5. "Cookie settings" in the footer reopens the banner at any time.

The GTM container ID is `gtmId` in the city config. It is TBD, so GTM never loads until it is set.

## In the GTM container (owner setup)

- GA4 Configuration tag with the city's `ga4Id`, "Require additional consent: analytics_storage".
- One GA4 event tag per dataLayer event below (Custom Event trigger on the event name), passing the listed parameters.

## Events

Pushed with `track()` from `lib/analytics/events.ts` (typed, so names stay consistent).

| Event | Parameters | When |
|---|---|---|
| `video_play` | `video_id` | A visitor plays a video on the site |
| `brief_send` | `package` (video / reels / unsure) | A business sends its brief to WhatsApp from Advertise with us |
