# Best in Almaty: Build Plan (for approval)

Status: **DRAFT, waiting for owner approval.** No application code has been written yet.
This plan covers the brief end to end. Open questions are in section 11. Assumptions are marked with ⚑.

---

## 1. Architecture at a glance

```
            bestinalmaty.com  (later bestinastana.com …)
                      │
              Vercel Edge Middleware
   host → city slug, locale, Turnstile/consent headers
                      │  rewrite (invisible to the user)
                      ▼
   app/[city]/[locale]/…   Next.js App Router (RSC, static + ISR)
        │            │                  │
   Server Actions  Route handlers    Cron routes (Vercel Cron)
   (votes, wizard) (webhooks, feeds) (YouTube sync, expiry, reminders,
        │            │                fraud scan, beehiiv reconcile)
        └─────┬──────┘
              ▼
   Data layer (Drizzle)  ──►  Postgres + PostGIS (Neon)
     ├─ public schema: cities, places, votes, videos …
     └─ pii schema:   people, sessions, codes, claims evidence
                      (own connection string, so it can move to a KZ host)
   Vercel Blob (logos, photos, claim documents: private)
   External: MapTiler · beehiiv · PayPro Global · YouTube Data API ·
             Turnstile · GTM/GA4 · EmailProvider (TBD) · IndexNow
```

### Key decisions

| Topic | Decision | Why |
|---|---|---|
| Package manager | pnpm, Node 22 | Fast, strict lockfile |
| Framework | Next.js 15 App Router, TypeScript strict, React Server Components | Full HTML on first response, which AI crawlers need |
| Multi-city routing | Middleware maps `Host` to a city slug and **rewrites** `/c/cafes` to `/almaty/en/c/cafes` internally. Pages never read `headers()`. | Pages stay static/ISR per city (`generateStaticParams` over cities). With header-based detection every page would become dynamic, which hurts Core Web Vitals. |
| Preview / localhost | Unknown hosts fall back to `DEFAULT_CITY`. `?city=astana` works only outside production. | Vercel preview URLs are `*.vercel.app` |
| i18n | Every UI string goes through `t()` from `messages/en.json` (next-intl). Translatable DB text is stored as `jsonb` `{ "en": "…" }`. Russian later is served at `/ru/...`, rewritten to `[locale]=ru`, plus a new messages file. | English only now, with nothing to rebuild later |
| Styling | Tailwind CSS v4 with brand tokens as CSS variables; Inter through `next/font`; Lucide icons | Section 14 |
| Database | Neon Postgres 16 + PostGIS + `pg_trgm` + `unaccent`. Drizzle ORM; migrations in `/drizzle`. | Spatial queries plus fuzzy search, with no extra search service |
| PII isolation | Emails, phones, names, sessions and codes live in a separate `pii` schema, read through `PII_DATABASE_URL`. Public tables refer to people only by opaque UUIDs. | Data localisation (section 15): the PII store can move to a Kazakhstan host without moving the rest |
| Region ⚑ | Neon `aws-eu-central-1` (Frankfurt); Vercel functions `fra1` | Closest supported region to Almaty. Needs the lawyer's input (OPEN_ITEMS). |
| Auth | Small custom email-code auth: 6-digit code, hashed (argon2/sha256 + pepper), 10 min expiry, 5 attempts, opaque session token in an httpOnly Secure SameSite=Lax cookie, sessions in `pii.sessions` | No passwords; fewer moving parts than Auth.js for codes |
| Admin 2nd factor ⚑ | TOTP (authenticator app) on top of the email code, admin email allowlist in env | Free, standard |
| Rate limiting ⚑ | Postgres-backed sliding-window table (`rate_limits`) behind a `RateLimiter` interface | No new paid service. It can be swapped for Upstash later. |
| Email | `EmailProvider` interface. Implementations: `console` (dev/preview) and the chosen provider. Templates in React Email. | Provider is TBD |
| Background jobs | Vercel Cron → `/api/cron/*` (protected by `CRON_SECRET`) | Built into the hosting |
| Images | Vercel Blob; `next/image` with AVIF/WebP; alt text required in the upload form | CWV + accessibility |
| Testing | Vitest (unit + DB integration against a PostGIS container), Playwright (e2e smoke), Lighthouse CI on preview URLs | Definition of done |
| CI | GitHub Actions: typecheck, lint, test (with a `postgis/postgis` service), build, Lighthouse CI | |

---

## 2. Repository layout

```
/app/[city]/[locale]/            public pages (section 3)
/app/[city]/[locale]/admin/      admin panel
/app/api/                        webhooks, cron, feeds, map GeoJSON, badge image
/app/(root)/                     robots.txt, sitemap*.xml, llms.txt, IndexNow key (city-aware handlers)
/components/                     ui/ (design system), map/, vote/, listing/, wizard/ …
/config/cities/almaty.ts         city config (typed by CityConfig, validated by zod)
/config/cities/_template.ts
/config/content-rules/           EN + RU keyword blocklists, disposable domains
/data/almaty/                    districts.geojson, neighbourhoods.geojson (hand-editable), boundary report
/db/schema/                      Drizzle schema (public + pii)
/drizzle/                        migrations (incl. PostGIS triggers)
/lib/                            city, i18n, auth, votes/scoring, geo, email, payments, beehiiv, youtube, analytics, turnstile
/messages/en.json
/scripts/new-city.ts
/scripts/boundaries/             Overpass fetch → GeoJSON + coverage report → DB import
/scripts/seed/                   Google + 2GIS importer (dry run → CSV → approve → import)
/docs/                           PLAN, OPEN_ITEMS, DATA_SOURCES, NEW_CITY, ANALYTICS, RUNBOOK
/public/brand/                   logo files (supplied by the owner)
```

---

## 3. Routes → implementation

All public pages are server-rendered with full HTML. "Static/ISR" means built ahead of time and refreshed in the background.

| Route | Render | Notes |
|---|---|---|
| `/` | ISR 5 min | Map hero is a client island over a static poster image (see section 6). Trending etc. are server-rendered. |
| `/map` | Static shell + client map | Accessible list view of the same results next to the map |
| `/c/[category]` | ISR | Ranked by vote score; filters by neighbourhood |
| `/c/[category]/[neighbourhood]` | ISR, generated only when ≥ N live listings (config, default 3) | Programmatic "Best cafés in Medeu" pages, each with intro text. Thin pages are left out (`noindex`) until they have content. |
| `/p/[slug]` | ISR + on-demand `revalidateTag` on edit | Live vote counts refresh in a small client island; the HTML always carries the last counts |
| `/n`, `/n/[slug]` | ISR | |
| `/compare/places`, `/compare/neighbourhoods` | Dynamic (query params), cached | Canonical = sorted IDs, so the same comparison has one URL |
| `/leaderboards` | ISR 5 min | Tabs: all-time / this month × category / neighbourhood |
| `/videos`, `/videos/[slug]` | ISR | |
| `/for-business` | Static | |
| `/list`, `/claim/[slug]`, `/dashboard` | Dynamic, `noindex` | |
| `/collaborate`, `/about`, `/contact` | Static (form posts to a server action) | |
| `/terms`, `/privacy` (Privacy & Cookie Policy; `/cookies` redirects to `/privacy#cookies`) | Static, DRAFT banner until approved | |
| `/admin/*` | Dynamic, `noindex`, admin session + TOTP | |
| `/sitemap.xml` (index) → `sitemap-listings.xml`, `-neighbourhoods`, `-categories`, `-videos`, `-pages` | Route handlers | Per city via host |
| `/robots.txt`, `/llms.txt`, `/llms-full.txt` | Route handlers | |
| `/api/badge/[slug].svg`, `/embed/badge/[slug]` | Edge, cached | Embeddable badge; shows "inactive"/blank when the plan expires |
| `/api/webhooks/paypro`, `/api/webhooks/beehiiv` | Node | Signature verified, idempotent |
| `/api/cron/*` | Node | See section 9 |

---

## 4. Data model

All city-owned tables carry `city_id`. IDs are UUIDv7. Timestamps are `timestamptz`; month keys are computed in `Asia/Almaty`.

### public schema

| Table | Key columns |
|---|---|
| `cities` | id, slug, name, domain, timezone, bounds (geometry Polygon) — mirrored from config by `pnpm db:sync-cities` |
| `districts` | id, city_id, slug, name (jsonb), osm_id, geom MultiPolygon(4326) |
| `neighbourhoods` | id, city_id, district_id, slug, name (jsonb), intro (jsonb), geom MultiPolygon, geom_source (`osm`\|`manual`), osm_id |
| `categories` | id, key, label (jsonb), schema_type, sort |
| `city_categories` | city_id, category_id, enabled — seeded from config; admin toggles. **Config = initial set, DB = runtime truth.** |
| `listings` | id, city_id, slug, status (`seeded`\|`pending_review`\|`live`\|`rejected`\|`suspended`), tier (`free`\|`paid`), claimed, category_id, neighbourhood_id (set by trigger), name, address, location geography(Point), phone (E.164), website, price_level 1–4, paid_until, paid_fields_hidden_at, verified_badge (generated: tier=paid ∧ claimed ∧ paid_until>now), source (`google`\|`2gis`\|`owner`\|`admin`\|`osm`), source_place_ids jsonb, last_verified_at, search tsvector |
| `listing_hours` | listing_id, weekday 0–6, opens, closes (closes < opens = past midnight), plus `listing_hours_notes` |
| `listing_paid_profile` | listing_id, logo_blob, long_description (jsonb), socials jsonb (instagram/tiktok/facebook/youtube), whatsapp, amenities text[], attributes jsonb, ai_profile jsonb (section 10.2 shape, zod-validated) |
| `listing_faqs` | listing_id, question (jsonb), answer (jsonb), sort — max 6 |
| `listing_photos` | listing_id, blob_url, alt (jsonb), sort — max 10 (DB check + UI) |
| `listing_owners` | listing_id, person_id, role — one person can own many listings (chains) |
| `listing_revisions` | pending edits waiting for review (diff jsonb) |
| `claims` | listing_id, person_id, method (`code_phone`\|`code_email`\|`document`), status, evidence_blob (private), reviewed_by, reason |
| `votes` | id, voter_id, listing_id NULL, neighbourhood_id NULL (CHECK exactly one), value ±1, cast_at, month_key, removed_at, removed_reason. UNIQUE(voter_id, listing_id) / UNIQUE(voter_id, neighbourhood_id) where not removed |
| `vote_tallies` | target, up, down, score (0–100) — updated in the same transaction as the vote |
| `vote_tallies_monthly` | target, month_key, up, down, score |
| `fraud_flags` | target, kind (`spike`, `ip_cluster`, …), details jsonb, status |
| `videos` | id, city_id, youtube_id, slug, title, description, published_at, duration_s, thumbnail, is_short, hidden |
| `video_tags` | video_id, listing_id NULL, neighbourhood_id NULL, start_s NULL |
| `payments` | id, listing_id, person_id, paypro_order_id, amount_kzt, status, period_start, period_end |
| `payment_events` | raw IPN body, signature_ok, processed_at, idempotency key |
| `listing_stats_daily` | listing_id, date, views, contact_clicks (by type) |
| `seed_runs`, `seed_candidates` | dry-run results, match evidence, decision |
| `audit_log` | actor_id, action, entity, before/after jsonb, at |
| `rate_limits` | key, window_start, count |

### pii schema (separate connection)

| Table | Key columns |
|---|---|
| `people` | id, email (citext, unique), name, phone, roles (`voter`, `owner`, `admin`), email_verified_at, beehiiv_subscriber_id, beehiiv_status, beehiiv_checked_at, banned_at, totp_secret (encrypted, admins only), created_ip_hash |
| `sessions` | token hash, person_id, expires_at, user agent |
| `verification_codes` | target (email/phone), purpose, code_hash, expires_at, attempts |
| `consents` | person_id, kind (`newsletter`, `personal_data`), text_version, given_at, ip_hash |

We store IP addresses only as salted hashes, for rate limits and fraud checks.

**Neighbourhood assignment:** a trigger on `listings.location` runs `ST_Contains` against the city's neighbourhoods. If the point falls in a gap, it takes the nearest polygon within 300 m and flags the listing; if there is none, the admin must assign one.

---

## 5. Voting and scoring

- **Vote score** = Wilson lower bound (z = 1.96) of up / (up + down) × 100, rounded. 0 votes → no score (shown as "New"). Pure function in `lib/votes/score.ts`, with property-based tests.
- **All-time votes** = active up + down votes.
- **Monthly votes** ⚑ = active votes whose latest cast or change falls in the current Almaty calendar month. If someone changes a vote in December, it moves from November's bucket to December's. The tallies update in the same transaction.
- **Trending** = ranked by the monthly score, with a minimum number of monthly votes (config, default 5); ties broken by monthly vote count.
- **Anti-fraud:** Turnstile token on every vote (cached for 30 min per session to avoid friction); rate limits per person (30/h) and per IP hash (60/h); disposable domains blocked at sign-up; hourly spike scan (votes in the last 24 h from accounts younger than 48 h > threshold and > 5× baseline → `fraud_flags`); admin can remove votes in bulk (soft delete + tally recompute) and ban voters.
- **Can vote** = email verified ∧ beehiiv status active ∧ not banned. beehiiv status is checked at sign-up, updated by webhook (if the plan has webhooks), and re-checked when older than 24 h (also in a nightly reconcile).

---

## 6. Map (MapLibre + MapTiler)

- **Hero performance plan** (Lighthouse 90+ while using WebGL): the server renders a static poster (pre-rendered final-view image, AVIF) plus a search bar, so the LCP is that image. After `requestIdleCallback`, MapLibre loads through a dynamic import and fades in. Map JS is never in the first-load bundle.
- **Flyover:** start camera over the Tien Shan (terrain from MapTiler terrain-rgb, exaggeration ~1.3), `flyTo` the city view from config. A "Skip" button; `prefers-reduced-motion` opens on the final view.
- **Device tiers:** WebGL2 + `hardwareConcurrency ≥ 4` + `deviceMemory ≥ 4` → terrain + 3D buildings; otherwise 3D buildings only with no terrain; WebGL failure → static map image plus the list view.
- **Layers:** districts/neighbourhoods from a cached GeoJSON endpoint (simplified with `ST_SimplifyPreserveTopology`); hover shows name, listing count and vote score; click flies there. Pins come from `/api/map/listings?category=` as GeoJSON with clustering. Paid pins are larger with the badge; video pins get a play glyph. Pins are SDF/SVG icons in the Pin Bold style.
- **Accessibility:** the same results as a keyboard-navigable list (`/map` sidebar, and a "Show as list" link on the hero).

---

## 7. Data acquisition

### Boundaries (M2)
`scripts/boundaries/fetch.ts --city almaty`: Overpass query for the city relation, then `admin_level=9` districts (expect 8) and microdistrict candidates (`place=suburb|neighbourhood|quarter`, `landuse=residential` named "мкр …"/"микрорайон …"). Output goes to `data/almaty/*.geojson` plus `boundary-report.md` (which known microdistricts are missing or are points only). Hand-drawn polygons in `neighbourhoods.geojson` override OSM by slug. `pnpm boundaries:import` loads them into the DB.
⚑ The cloud build sandbox can't reach `overpass-api.de`. I'll run the script where it can, or the owner runs it locally; its output is committed.

### Seed importer (M3): ⚠ risk to resolve first
`docs/DATA_SOURCES.md` will summarise both providers' **current** terms for the owner to sign off before the importer is built. My understanding today, **to be confirmed by reading the current terms**:
- **Google Maps Platform** generally forbids storing Places content except place IDs (with limited, short-term caching of some fields), and forbids showing Google Maps content on a **non-Google map**. Our map is MapLibre/MapTiler, which could rule out displaying Google-sourced facts at all.
- **2GIS API** licences often restrict building a stored database from their data.

So the "found in both" rule may be allowed only as a **one-time existence check**, with the stored facts coming from somewhere else (owner, OSM, our own verification), or not allowed at all. The importer is built so the sources are pluggable (`GoogleSource`, `TwoGisSource`, `OsmSource`). The matching logic (Cyrillic↔Latin transliteration, stripping legal forms like ТОО/ИП, trigram + Jaro-Winkler similarity ≥ 0.85, distance ≤ 75 m, Google `businessStatus = OPERATIONAL`) is shared and tested. `--dry-run` writes `seed-<city>-<date>.csv` for review → admin approves the run → import as `status=seeded, tier=free`. The OSM + manual fallback is ready either way.

### Videos (M5)
Nightly sync of the channel's uploads playlist. ⚑ **Shorts:** YouTube Shorts can now be up to **3 minutes**, so "≤ 60 s" would let Shorts through. I propose `is_short = duration ≤ 180 s OR vertical thumbnail aspect`, plus an admin "hide / not a short" override.

---

## 8. Business funnel, claims, payments

- **Wizard** (`/list`): one step per screen, progress bar, state saved to a `wizard_drafts` row keyed by session (resume link emailed). Steps exactly as brief section 12. Step 0 searches existing listings with trigram matching and switches to the claim flow.
- **Automatic checks** before the manual queue: Turnstile, honeypot, rate limit, disposable email, duplicate (`similarity(name) > 0.6 ∧ ST_DWithin 100 m`), EN+RU keyword blocklist (on all text fields + image alt), inside city bounds, `+7` phone (libphonenumber). **Nothing goes live without admin approval.**
- **Ownership verification:** email code, or ⚑ **phone code needs an SMS provider (paid, not in the stack)**. Until one is approved, phone verification is "admin calls the listed number" in the queue. Document upload goes to private Blob, visible to admins only, deleted 90 days after the decision.
- **PayPro Global:** hosted checkout link built server-side with `listing_id` and `owner_id` custom fields. The IPN handler verifies the signature, logs the raw event, is idempotent on IPN id and is a tested state machine (`OrderCharged`, `SubscriptionChargeSucceed`, `SubscriptionChargeFailed`, `SubscriptionTerminated`, `OrderRefunded`, …). On success: tier=paid, `paid_until`, payment row, receipt email, GA4 `purchase` through the Measurement Protocol.
- **Daily cron:** reminders at 14 and 3 days before renewal or expiry; on expiry, tier=free (paid fields hidden, kept 90 days, then purged); badge turns off automatically (`verified_badge` is computed, not stored).
- **Badge embed:** `<a href="…/p/slug"><img src="…/api/badge/slug.svg" alt="Verified · Best in Almaty"></a>`.

---

## 9. Cron jobs

| Job | Schedule (Almaty) |
|---|---|
| YouTube sync | nightly 03:00 |
| beehiiv reconcile | nightly 04:00 |
| Plan reminders + expiry downgrade + 90-day purge | daily 09:00 |
| Fraud spike scan | hourly |
| Sitemap / IndexNow catch-up | hourly (IndexNow is also pinged immediately on publish and update) |

---

## 10. AI discovery, analytics, legal (summary)

- **JSON-LD** builders in `lib/seo/jsonld.ts`, one per schema type (section 10.1 mapping), with snapshot tests. Votes are expressed as `interactionStatistic` (`LikeAction` / `DislikeAction` counts) plus a `PropertyValue` "Best in Almaty vote score", **never `aggregateRating`**. `BreadcrumbList` everywhere; `VideoObject` on video pages; `FAQPage` for paid FAQs.
- **robots.txt** allows the listed AI crawlers; `/admin`, `/dashboard`, `/list` and `/api` are disallowed.
- **llms.txt** generated per city from the DB: site description, categories, neighbourhoods, top pages, and paid AI profiles in `llms-full.txt`.
- **NAP consistency:** one `formatAddress`/`formatPhone` used on every page, in JSON-LD and in feeds.
- **Analytics:** GTM loads only after the consent banner initialises Consent Mode v2 with everything `denied` by default. Our own banner, no paid consent platform. Typed `track(event, params)` helper for the section 16 events; `purchase` sent server-side. Owner stats (views, contact clicks) are counted first-party in `listing_stats_daily`, so they work without consent cookies (no personal data stored).
- **Legal:** Terms, Privacy and Cookie drafts under Kazakh law (incl. the Law "On Personal Data and Their Protection"), with a visible **DRAFT** banner controlled by a config flag until the lawyer approves. Data localisation is flagged; the PII schema split makes a move possible.

---

## 11. Questions I need answered before or during M1

1. **Branches and `main`.** The repo has no commits, so there is no `main` to open PRs against. May I push one initial commit (README + `.gitignore`) to `main`, or will you create it? And for "one PR per milestone": may I use one branch per milestone (`claude/m1-foundation`, `claude/m2-map`, …) so milestones don't have to wait for each other to merge? Otherwise I reuse a single branch and each milestone waits for the previous merge.
2. **Hosting region.** OK to start in Neon Frankfurt (`aws-eu-central-1`) + Vercel `fra1`, with PII in a separate schema that can move later?
3. **Email provider** (paid, needs your approval). Options: Resend (simplest, good with Next.js), Postmark (best deliverability), Amazon SES (cheapest). M1 to M3 work with the console stub, so this is needed by M4.
4. **SMS** for phone-code verification is a paid service not in the stack. OK to launch with email code + document upload + "admin calls the number", and add SMS later?
5. **Rate limiting** in Postgres (no new service) rather than Upstash Redis: OK?
6. **Vercel + Neon connection.** You connect the repo to Vercel and add Neon (with PostGIS enabled) from the Marketplace; I can't do that from here. Preview links need that in place.
7. **Brand files.** Please add the logo files to `/public/brand/` (or send them). I'll use clearly marked placeholders until then.

The rest of the TBDs are in `docs/OPEN_ITEMS.md` and don't block M1.

---

## 12. Milestones (one PR each)

| # | Milestone | Main deliverables | Blocked on |
|---|---|---|---|
| **M1** | Foundation | Next.js + TS + Tailwind scaffold; CityConfig type + zod validation + `almaty.ts` + `_template.ts` + `scripts/new-city.ts`; host→city middleware rewrite; i18n plumbing; Drizzle + PostGIS + base schema (cities, categories, PII split); design tokens, Inter, header/footer (MYTHEON, "Made with ❤️ in Kazakhstan", credits, socials from config); legal drafts with DRAFT banner; consent banner + GTM Consent Mode v2; `EmailProvider` interface + console impl; CI (typecheck, lint, Vitest, build, Lighthouse CI); `.env.example`; `docs/OPEN_ITEMS.md` | Q1, Q6 for preview |
| **M2** | Map + neighbourhoods | Boundary scripts + report; districts/neighbourhoods tables + import; map component (flyover, terrain tiers, reduced motion, 2D fallback, list view); homepage hero; `/map`; `/n`, `/n/[slug]` (scores show "New" until M4) | MapTiler key, Overpass run |
| **M3** | Listings + seeding | Listings schema + neighbourhood trigger; categories; `/p/[slug]`, `/c/[category]`, `/c/[category]/[n]`; hours + open-now; search; pins on the map; `DATA_SOURCES.md` → **owner sign-off** → importer (dry run → CSV → admin approve → import); importer tests | Terms sign-off, API keys |
| **M4** | Voting | Subscribe-to-vote (consent → beehiiv → email code → session); votes + tallies + Wilson score; leaderboards; trending; homepage sections; anti-fraud + admin fraud tools; scoring tests | beehiiv API, email provider |
| **M5** | Videos | YouTube sync cron; admin tagging with timestamps; `/videos`, `/videos/[slug]`; listing "Featured in our videos"; play-icon pins | Channel ID, API key |
| **M6** | Business funnel | `/for-business`; wizard; claim flow; verification; review queue; owner dashboard (edit, media, votes, stats, badge preview); `/collaborate` | |
| **M7** | Payments | PayPro checkout + IPN state machine + tests; receipts; reminders; expiry/downgrade; badge + embed; payments admin | PayPro product + keys, price, refund policy |
| **M8** | AI discovery | JSON-LD for every type; AI profile form; `llms.txt`; split sitemaps; IndexNow; programmatic page intros; robots | |
| **M9** | Compare + polish | Both compare pages; performance pass; accessibility audit (axe + manual keyboard); full Playwright suite; Lighthouse 90+ on key pages | |
| **M10** | Launch | Domain + production env; admin accounts + TOTP; `docs/NEW_CITY.md` (tested by making a throwaway `astana` config on a preview); `docs/RUNBOOK.md` | Launch date |

Each PR includes: a description of what's done and not done, test results, a Lighthouse summary for the touched pages, and an updated OPEN_ITEMS.

---

**Next step:** once you approve this plan (with any changes) and answer Q1, I start M1.

---

## Implementation notes (M1)

Changes from the plan above, because of what the current Next.js version requires or allows:

- **Next.js 16** is current. Middleware is now `proxy.ts`. Cache Components are on: pages are prerendered per city and locale through `generateStaticParams` in the root layout `app/[city]/[locale]/layout.tsx`. Any server component reads the city and locale through `next/root-params` (`lib/city/server.ts`).
- **i18n** uses a small typed translator (`lib/i18n/messages.ts`) instead of next-intl. It gives typed keys, and `{city}`/`{brandName}` are injected automatically. Adding Russian means a `messages/ru.json` file and `"ru"` in a city's `locales`.
- **Migrations** are split: `drizzle/public` and `drizzle/pii`, each with its own config and migrations table, so the pii schema can move to another database on its own.
- **Legal texts** are markdown in `content/legal/en/` with city placeholders. Lawyer notes are visible while `legalDraft: true`. The build fails if any remain once it is set to `false`.
- **Category toggles:** `pnpm db:sync-cities` seeds new city/category pairs from the config and never overrides an admin's toggle unless run with `--reset-category-toggles`.
