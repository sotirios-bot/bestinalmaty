# Data sources

Every fact on the site comes from one of the sources below. **Nothing is invented**: no business data, reviews, votes, prices or statistics. This page needs the owner's sign-off before the seed importer may run (`SEED_TERMS_APPROVED=yes`).

## 1. Seeded listings (Google Places + 2GIS)

**What:** basic facts for places that exist today: name, address, coordinates, phone, website. Status `seeded`, shown as unclaimed free listings.

**How (`pnpm seed:dry-run`):**

1. Google Places API (New) Text Search, per category query (`lib/seed/sources.ts → CATEGORY_QUERIES`), over a grid that covers the city bounds.
2. For each Google result, 2GIS Catalog API (`/3.0/items`) near the same point.
3. A place is kept only if **all** of these hold (`lib/seed/match.ts`):
   - Google says `businessStatus = OPERATIONAL`;
   - a 2GIS item's name matches (Jaro-Winkler / trigram similarity ≥ **0.85** after normalising quotes, case and legal forms);
   - the two pins are within **75 m**.
4. The dry run writes a `seed_runs` row, every candidate with the decision and reason, and `data/seed/<run>.csv`. Nothing is public yet.
5. An admin reviews the run in **/admin/seed**, can exclude single rows, then approves. Only then are listings created (`lib/seed/import.ts`), with `source_place_ids` and `last_verified_at`.

**Not stored:** ratings, review text, review counts, photos, opening hours or prices from either source.

**Terms (owner to confirm before running):**

| Source | Concern | Our approach |
|---|---|---|
| Google Places API | Google Maps Platform terms restrict caching Places content (place IDs may be stored indefinitely; other content generally for limited periods) and showing Places data on a non-Google map. | We store Google place IDs; displayed facts are confirmed by a second source (2GIS). **Needs owner/legal confirmation that this use is allowed, or a switch to showing only 2GIS-derived fields.** |
| 2GIS API | Commercial use and storage need a 2GIS API key and agreement. | Use only with a key and an agreement that covers storage and display. |

Both APIs are used only through official endpoints with keys (`GOOGLE_PLACES_API_KEY`, `TWOGIS_API_KEY`). No scraping.

## 2. Neighbourhood and district boundaries (OpenStreetMap)

**What:** district (admin_level 9) and microdistrict polygons.

**How:** `pnpm boundaries:fetch` queries the Overpass API inside the city bounds and writes `data/<city>/*.geojson`; after review, `pnpm boundaries:import` loads them, assigns every listing to a neighbourhood from its pin (PostGIS trigger), and writes `data/<city>/coverage.md`. Microdistricts mapped in OSM only as points can become **estimated** areas (`--points`, Voronoi cells inside the district), marked `geom_source = 'estimated'` for admin review.

**Licence:** ODbL 1.0. Attribution "© OpenStreetMap contributors" is shown in the site footer and in the files.

## 3. Map tiles and terrain (MapTiler)

Basemap style, vector tiles and terrain-RGB from MapTiler under its terms (key: `NEXT_PUBLIC_MAPTILER_KEY`). Attribution is shown on the map. Without a key the map shows only our polygons and pins.

## 4. Videos (YouTube Data API v3)

Titles, descriptions, durations and thumbnails of the channel's public uploads (`youtubeChannelId`, `YOUTUBE_API_KEY`), synced nightly. Shorts (≤ `shortsMaxSeconds`) are excluded unless an admin marks a video "not a Short". Videos play through the youtube-nocookie embed only after a click.

## 5. Owner-supplied content

Free listings: name, category, address, pin, phone, website, short description, hours. Paid listings add logo, photos, long description, socials, amenities, FAQs and the AI-discovery profile (which may include prices). All of it is entered by the business owner, checked by the content rules (no alcohol, no massage or adult services) and approved by an admin before it is shown. The llms-full.txt file labels AI profiles as "written by the verified owner".

## 6. Votes

Up/down votes from verified newsletter subscribers only. Scores are the Wilson lower bound (95%) × 100 computed from the votes table. We never add, edit or import votes; admins can only remove fraudulent ones (soft delete, logged in the audit log).

## Local demo data

`pnpm seed:demo` fills a **local** database with obviously fictional rows ("Demo Café 3", "Demo area B2", address "Demo address, not a real place") so the UI can be reviewed. It refuses to run unless `DATABASE_URL` points at localhost, and `pnpm seed:demo --remove` deletes it.
