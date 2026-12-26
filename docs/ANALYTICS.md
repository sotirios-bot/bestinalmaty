# Analytics

## How it works

There is no cookie banner.

1. An inline script in `<head>` (`lib/analytics/gtm-snippet.ts`) runs before anything else. It sets the Google Consent Mode v2 defaults: analytics granted, advertising always denied.
2. Google Tag Manager then loads on every page.
3. A visitor can turn analytics off with the switch at the top of the Privacy page (`components/consent/AnalyticsSwitch.tsx`). The choice is stored in the essential cookie `bia_consent` (180 days, versioned by `CONSENT_VERSION`).
4. With analytics off, GTM is not loaded at all. Turning them off also deletes the `_ga` cookies.

The legal side of running analytics without a banner is with the lawyer (see `docs/OPEN_ITEMS.md`).

The GTM container ID is `gtmId` in the city config: `GTM-5FFWMCJL`.

## In the GTM container (owner setup)

- GA4 Configuration tag with the city's `ga4Id`, "Require additional consent: analytics_storage".
- One GA4 event tag per dataLayer event below (Custom Event trigger on the event name), passing the listed parameters.

## Events

Pushed with `track()` from `lib/analytics/events.ts` (typed, so names stay consistent).

| Event | Parameters | When |
|---|---|---|
| `video_play` | `video_id` | A visitor plays a video on the site |
| `brief_send` | `package` (video / reels / unsure) | A business sends its brief to WhatsApp from Advertise with us |
