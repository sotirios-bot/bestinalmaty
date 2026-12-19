# Data sources

Every fact on the site comes from one of the sources below. **Nothing is invented**: no business data, reviews, votes, prices or statistics. This page needs the owner's sign-off before the seed importer may run (`SEED_TERMS_APPROVED=yes`).

## 1. Seeded listings (Google Maps / Google Places API)

**What:** basic facts for places that exist today: name, address, coordinates, phone, website. Shown as unclaimed free listings, credited "from Google Maps".

**How (`pnpm seed:import`):**

1. Google Places API (New) Text Search, per category query (`lib/seed/sources.ts → CATEGORY_QUERIES`), over a grid that covers the city bounds.
2. A place is kept only if **all** of these hold (`lib/seed/match.ts`):
   - Google says `businessStatus = OPERATIONAL`;
   - its pin is inside the city bounds;
   - it has a name and an address;
   - its name passes our content rules (no alcohol-focused venues, no massage or adult services).
3. Kept places are added as listings **waiting for review** (`pending_review`), with the Google place ID and `last_verified_at`. Nothing is public yet. Every candidate, kept or not, is written to `data/seed/<date>.csv` with the reason.
4. An admin checks and approves or rejects each place in **/admin/review**.

**Not stored:** ratings, review text, review counts, photos, opening hours or prices.

**Terms (owner to confirm before running):**

| Concern | Our approach |
|---|---|
| Google Maps Platform terms limit how long Places content may be stored: place IDs may be kept indefinitely, other content only for limited periods. | We keep the place ID for good. **Open point:** either refresh each seeded listing's facts from Place Details on a schedule (costs per call), or replace them with facts the owner confirms when they claim the listing. To decide before launch. |
| Places data should be shown on or with a Google map, with attribution. | Every listing page has a Google map, and seeded listings say their facts come from Google Maps. |

Only the official API, with a key (`GOOGLE_PLACES_API_KEY`). No scraping.

## 2. Neighbourhoods

A curated list of areas, each with an **approximate** centre we set by hand; the shapes are estimated from those centres (marked `geom_source = 'estimated'`). They are for browsing only and are not official boundaries.

## 3. Maps (Google Maps)

All maps are Google Maps under the Google Maps Platform terms. With `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` the Maps JavaScript API shows our pins; without a key, pages show Google's standard embed centred on the same point. "Show on map" and directions are plain links to Google Maps. Distances on cards are straight lines from downtown (the Golden Square, `map.center` in the city config).

## 3b. Weather (MET Norway)

The homepage "Weather now" tile uses MET Norway's free Locationforecast API (no key, CC BY 4.0, credited on the card), cached for 30 minutes. If it can't be reached, the tile is hidden.

## 3b2. Exchange rates (National Bank of Kazakhstan)

USD and EUR tiles use the official daily rates from the NBK's public feed (nationalbank.kz/rss/rates_all.xml, no key), cached for an hour. Hidden as "not available" if the feed can't be reached.

## 3c. City facts

Population: Bureau of National Statistics (stat.gov.kz, region Almaty). Area: the Almaty city page on gov.kz. Monthly cost of living: Wise's 2026 estimate for one person excluding rent ($696), shown in USD or EUR at the day's National Bank rate. All are in `content/almaty/about.ts` with their source links; update them when new figures are published. The homepage "Useful information" (`content/almaty/useful.ts`) quotes a 2026 visitor guide for taxi fares, with the source shown.

## 4. Videos (YouTube Data API v3)

Titles, descriptions, durations and thumbnails of the channel's public uploads (`youtubeChannelId`, `YOUTUBE_API_KEY`), synced daily. Shorts (≤ `shortsMaxSeconds`) are excluded unless an admin marks a video "not a Short". Videos play through the youtube-nocookie embed only after a click.

## 5. Owner-supplied content

Free listings: name, category, address, pin, phone, website, short description, hours. Paid listings add logo, photos, long description, socials, amenities, FAQs and the AI-discovery profile (which may include prices). All of it is entered by the business owner, checked by the content rules (no alcohol, no massage or adult services) and approved by an admin before it is shown. 

## Local demo data

`pnpm seed:demo` fills a **local** database with obviously fictional rows ("Demo Café 3", "Demo area B2", address "Demo address, not a real place") so the UI can be reviewed. It refuses to run unless `DATABASE_URL` points at localhost, and `pnpm seed:demo --remove` deletes it.
