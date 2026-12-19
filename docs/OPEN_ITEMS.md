# Open items

Each item names the env var or config value that holds its placeholder.

| Item | Placeholder | Status |
|---|---|---|
| Paid plan price (KZT/year) | `config/cities/almaty.ts` → `paidPriceKZT` | TBD |
| Refund policy | `/terms` draft section | TBD by owner |
| Transactional email provider | `EMAIL_PROVIDER`, `EMAIL_API_KEY` | TBD (Resend / Postmark / SES proposed) |
| SMS provider for phone verification | `SMS_PROVIDER` | Proposed: later; launch without it |
| Contact email | `contactEmail` | TBD |
| YouTube channel | `youtubeChannelId` | Set: `@bestinkz` |
| YouTube, TikTok links | `social.*` | Set: @bestinkz |
| beehiiv, Instagram links | `social.*` | TBD |
| beehiiv publication ID + API plan check (incl. webhooks) | `beehiivPublicationId`, `BEEHIIV_API_KEY` | TBD |
| GA4 + GTM IDs | `gtmId`, `ga4Id`, `GA4_API_SECRET` | TBD |
| MapTiler key | `NEXT_PUBLIC_MAPTILER_KEY` | TBD |
| Google Places key | `GOOGLE_PLACES_API_KEY` | TBD |
| 2GIS key | `TWOGIS_API_KEY` | TBD |
| YouTube Data API key | `YOUTUBE_API_KEY` | TBD |
| PayPro Global product + keys | `PAYPRO_PRODUCT_ID`, `PAYPRO_IPN_SECRET`, `PAYPRO_VENDOR_ACCOUNT_ID` | TBD |
| Turnstile keys | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | TBD |
| Google and 2GIS terms approval for seeding | `docs/DATA_SOURCES.md`, `SEED_TERMS_APPROVED` | Needs owner sign-off. Risk: Google terms may forbid showing its data on a non-Google map. |
| PayPro checkout URL parameters and IPN signature formula | `lib/payments/paypro.ts` | Confirm against the PayPro account docs before launch |
| PayPro test orders in production | `PAYPRO_ALLOW_TEST` | Off by default |
| Vercel plan for hourly crons (fraud scan, IndexNow) | `vercel.json` | Hobby allows daily crons only |
| Real neighbourhood boundaries | `pnpm boundaries:fetch` (Overpass) then `boundaries:import` | Not run yet: Overpass is not reachable from the build sandbox |
| Admin panel language | `app/[city]/[locale]/admin` | English only (internal tool) |
| Data localisation decision (hosting region) | Proposed Neon `aws-eu-central-1` + Vercel `fra1`; PII in a separate schema (`PII_DATABASE_URL`) | Lawyer |
| Legal pages review | `legalDraft: true` flag | Lawyer |
| Nightlife & lounges: keep (no alcohol content) or drop? | `categories` in city config | Confirm with owner |
| YouTube Shorts cut-off (Shorts can now be up to 3 min) | `shortsMaxSeconds` (proposed 180) | Confirm with owner |
| Brand asset files | `/public/brand/` (placeholders in place, same filenames) and `components/brand/BrandMark.tsx` | Owner to supply |
| Repo default branch | Set `main` as the default branch in GitHub settings | Owner |
| Vercel project + Neon (PostGIS) connection | | Owner |
| Email provider for M4 (Resend / Postmark / SES) | `EMAIL_PROVIDER` | Owner (plan Q3) |
| SMS for phone-code verification | | Proposed: later (plan Q4) |
| Rate limiting in Postgres instead of Redis | `rate_limits` table | Proposed (plan Q5) |
| Map camera settings (centre, bounds, flyover start) | `map`, `bounds` in `config/cities/almaty.ts` | First estimates; tuned in M2 |
| Minimum age for accounts (draft says 16) | `content/legal/en/terms.md` | Lawyer |
| YouTube embeds: cookie consent before playback? | `content/legal/en/privacy.md` (section 8) | Lawyer |
| Payment record retention period | `content/legal/en/privacy.md` | Lawyer |
| Launch date | | TBD |
