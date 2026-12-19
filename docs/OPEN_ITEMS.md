# Open items

Each item names the env var or config value that holds its placeholder.

| Item | Placeholder | Status |
|---|---|---|
| Paid plan price (KZT/year) | `config/cities/almaty.ts` → `paidPriceKZT` | TBD |
| Refund policy | `/terms` draft section | TBD by owner |
| Transactional email provider | `EMAIL_PROVIDER`, `EMAIL_API_KEY` | TBD (Resend / Postmark / SES proposed) |
| Contact email | `contactEmail` | TBD |
| YouTube channel | `youtubeChannelId` | Set: `@bestinkz` |
| YouTube, TikTok links | `social.*` | Set: @bestinkz |
| Newsletter (beehiiv) and Instagram links | `social.*` | TBD |
| GA4 + GTM IDs | `gtmId`, `ga4Id`, `GA4_API_SECRET` | TBD |
| Google Maps JavaScript API key (+ optional map ID) | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | TBD |
| Google Places key | `GOOGLE_PLACES_API_KEY` | TBD |
| Keeping seeded Google facts fresh (Places storage terms) | `docs/DATA_SOURCES.md` §1 | Decide: scheduled Place Details refresh, or owner-confirmed facts on claim |
| YouTube Data API key | `YOUTUBE_API_KEY` | TBD |
| PayPro Global product + keys | `PAYPRO_PRODUCT_ID`, `PAYPRO_IPN_SECRET`, `PAYPRO_VENDOR_ACCOUNT_ID` | TBD |
| Turnstile keys | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | TBD |
| Google Places terms approval for seeding | `docs/DATA_SOURCES.md`, `SEED_TERMS_APPROVED` | Needs owner sign-off. All maps are Google Maps, which Google's terms expect when showing Places data. |
| PayPro checkout URL parameters and IPN signature formula | `lib/payments/paypro.ts` | Confirm against the PayPro account docs before launch |
| PayPro test orders in production | `PAYPRO_ALLOW_TEST` | Off by default |
| Admin panel language | `app/[locale]/admin` | English only (internal tool) |
| Data localisation decision (hosting region) | Proposed Neon `aws-eu-central-1` + Vercel `fra1`; PII in a separate schema (`PII_DATABASE_URL`) | Lawyer |
| Legal pages review | `legalDraft: true` flag | Lawyer |
| Nightlife & lounges: keep (no alcohol content) or drop? | `categories` in city config | Confirm with owner |
| YouTube Shorts cut-off (Shorts can now be up to 3 min) | `shortsMaxSeconds` (proposed 180) | Confirm with owner |
| Brand asset files | `/public/brand/` (placeholders in place, same filenames) and `components/brand/BrandMark.tsx` | Owner to supply |
| Repo default branch | Set `main` as the default branch in GitHub settings | Owner |
| Vercel project + Neon (PostGIS) connection | | Owner |
| Map camera settings (centre, bounds, flyover start) | `map`, `bounds` in `config/cities/almaty.ts` | First estimates |
| Minimum age for accounts (draft says 16) | `content/legal/en/terms.md` | Lawyer |
| YouTube embeds: cookie consent before playback? | `content/legal/en/privacy.md` (section 8) | Lawyer |
| Payment record retention period | `content/legal/en/privacy.md` | Lawyer |
| Neighbourhood list and approximate centres | `scripts/seed/demo-content.ts` (`PREVIEW_AREAS`) | First estimates; real list to confirm |
| Russian translation | `messages/ru.json`, `locales` in `config/cities/almaty.ts` | Later |
| Launch date | | TBD |
