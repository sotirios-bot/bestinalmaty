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

| Event | Parameters | Milestone |
|---|---|---|
| `map_interact` | `action` (open / skip_flyover / microdistrict_click), `neighbourhood` | M2 |
| `filter_category` | `category` | M2 |
| `search` | `search_term` | M3 |
| `view_listing` | `listing_id`, `category` | M3 |
| `vote_start`, `vote_cast` | `target_type`, `target_id`, `value` | M4 |
| `subscribe_start`, `subscribe_verified` | | M4 |
| `video_play` | `video_id` | M5 |
| `click_contact` | `listing_id`, `contact_type` | M3/M6 |
| `biz_landing_cta` | `cta` | M6 |
| `listing_wizard_step` | `step`, `plan` | M6 |
| `claim_start`, `claim_verified` | `listing_id` | M6 |
| `begin_checkout` | `listing_id`, `value`, `currency` | M7 |
| `purchase` | sent server-side via the Measurement Protocol | M7 |
| `compare_view` | `compare_type`, `ids` | M9 |

Owner dashboard stats (views, contact clicks) are counted first-party without cookies or personal data, so they work whatever the visitor chooses.
