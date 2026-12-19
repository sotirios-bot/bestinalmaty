# Open items

Each item names the env var or config value that holds its placeholder.

| Item | Placeholder | Status |
|---|---|---|
| Paid plan price (KZT/year) | `config/cities/almaty.ts` → `paidPriceKZT` | TBD |
| Refund policy | `/terms` draft section | TBD by owner |
| Transactional email provider | `EMAIL_PROVIDER`, `EMAIL_API_KEY` | TBD (Resend / Postmark / SES proposed) |
| SMS provider for phone verification | `SMS_PROVIDER` | Proposed: later; launch without it |
| Contact email | `contactEmail` | TBD |
| YouTube channel ID | `youtubeChannelId` | TBD |
| YouTube, TikTok, beehiiv, Instagram links | `social.*` | TBD |
| beehiiv publication ID + API plan check (incl. webhooks) | `beehiivPublicationId`, `BEEHIIV_API_KEY` | TBD |
| GA4 + GTM IDs | `gtmId`, `ga4Id`, `GA4_API_SECRET` | TBD |
| MapTiler key | `NEXT_PUBLIC_MAPTILER_KEY` | TBD |
| Google Places key | `GOOGLE_PLACES_API_KEY` | TBD |
| 2GIS key | `TWOGIS_API_KEY` | TBD |
| YouTube Data API key | `YOUTUBE_API_KEY` | TBD |
| PayPro Global product + keys | `PAYPRO_PRODUCT_ID`, `PAYPRO_IPN_SECRET`, `PAYPRO_VENDOR_ACCOUNT_ID` | TBD |
| Turnstile keys | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | TBD |
| Google and 2GIS terms approval for seeding | `docs/DATA_SOURCES.md` (M3) | Needs owner sign-off. Risk: Google terms may forbid showing its data on a non-Google map. |
| Data localisation decision (hosting region) | Proposed Neon `aws-eu-central-1` + Vercel `fra1`; PII in a separate schema (`PII_DATABASE_URL`) | Lawyer |
| Legal pages review | `legalDraft: true` flag | Lawyer |
| Nightlife & lounges: keep (no alcohol content) or drop? | `categories` in city config | Confirm with owner |
| YouTube Shorts cut-off (Shorts can now be up to 3 min) | `shortsMaxSeconds` (proposed 180) | Confirm with owner |
| Brand asset files | `/public/brand/` | Owner to supply |
| Repo `main` branch + branch-per-milestone | | Owner (plan Q1) |
| Vercel project + Neon (PostGIS) connection | | Owner |
| Launch date | | TBD |
