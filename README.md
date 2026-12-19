# Best in Almaty

## Preview

No database needed. In PowerShell, in the repo folder:

```powershell
git pull
pnpm install
pnpm dev
```

Then open http://localhost:3000. Without `DATABASE_URL`, `pnpm dev` creates a small built-in database in `.preview-db/` (PGlite, nothing to install) filled with fictional demo places and areas. Delete that folder to start fresh. With `DATABASE_URL` set, your own database is used instead.

Sign-in codes (voting, business, admin) are printed in the terminal. Admin email: `admin@example.com`.

An interactive guide to Almaty's hospitality, travel and tourism places: a 3D map, community votes, the Best in Kazakhstan videos, and business listings built to be found by AI assistants.
One codebase serves every city: each city is a config file plus a domain.

- **Plan and architecture:** [`docs/PLAN.md`](docs/PLAN.md)
- **Open items / TBDs:** [`docs/OPEN_ITEMS.md`](docs/OPEN_ITEMS.md)
- **Launching a new city:** [`docs/NEW_CITY.md`](docs/NEW_CITY.md)
- **Analytics and consent:** [`docs/ANALYTICS.md`](docs/ANALYTICS.md)
- **Where the data comes from:** [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md)

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Postgres + PostGIS (Neon) · Drizzle ORM · Vercel.

## Getting started

Requirements: Node 22+, pnpm 10, and Postgres 16 with PostGIS 3.

```bash
pnpm install
```

```bash
cp .env.example .env.local
```

```bash
pnpm db:setup
```

```bash
pnpm dev
```

Open http://localhost:3000. Unknown hosts (localhost, Vercel previews) serve `DEFAULT_CITY`; outside production, `?city=<slug>` picks another city.

### Preview with content (local only)

Until real boundaries and seed data exist, fill your local database with clearly fictional demo content:

```bash
pnpm seed:demo
```

Remove it again with `pnpm seed:demo --remove`. It refuses to run against any non-local database.

To try voting, the business wizard and the admin panel locally, set these in `.env.local` (any random strings work locally):
`SESSION_SECRET`, `IP_HASH_SALT`, `TOTP_ENCRYPTION_KEY`, and `ADMIN_EMAILS=you@example.com`. With `EMAIL_PROVIDER=console`, sign-in codes are printed in the terminal running `pnpm dev`. Without Turnstile or beehiiv keys, the bot check and newsletter check are skipped outside production.

- Admin: open `/admin`, enter an `ADMIN_EMAILS` address, then the code from the terminal, then set up an authenticator app with the key shown.
- Business: `/for-business` → `/list`.
- Cron jobs: `curl -H "Authorization: Bearer $CRON_SECRET" localhost:3000/api/cron/plans` (jobs: `youtube-sync`, `beehiiv-reconcile`, `plans`, `prune`, `fraud-scan`, `indexnow`).

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm typecheck` / `lint` | Type and lint checks |
| `pnpm test` | Unit tests; database tests too when `TEST_DATABASE_URL` points at a disposable PostGIS database |
| `pnpm db:generate` | Create migrations after changing `db/schema/*` (public and pii are separate) |
| `pnpm db:migrate` | Apply public + pii migrations |
| `pnpm db:sync-cities` | Mirror city configs and categories into the database (`--reset-category-toggles` to re-apply config on/off) |
| `pnpm new-city` | Generate a new city config (see docs/NEW_CITY.md) |
| `pnpm boundaries:fetch` / `boundaries:import` | OSM district + microdistrict boundaries → GeoJSON → database, with a coverage report |
| `pnpm seed:dry-run` | Google Places + 2GIS seed run for admin approval (needs `SEED_TERMS_APPROVED=yes`, see docs/DATA_SOURCES.md) |
| `pnpm seed:demo` | Fictional demo content for local preview (`--remove` to delete) |
| `pnpm lhci` | Lighthouse CI against a local production build |

## How the code is organised

```
proxy.ts                    host → city, rewrites /about → /almaty/en/about (internal)
app/[city]/[locale]/        all pages; root layout reads city/locale via next/root-params
config/cities/              one file per city (validated with zod at build time)
config/categories.ts        category master list
db/schema/public.ts         public data (no personal data)
db/schema/pii.ts            personal data, own connection + migrations (movable to a KZ host)
app/api/                    badge SVG, stats beacon, PayPro webhook, crons, map data
app/robots.txt, sitemap.xml, sitemaps/, llms.txt, llms-full.txt   discovery files (per city, from the Host header)
lib/                        city, i18n, email, analytics, legal, geo, votes, listings, payments, seed, cron, seo, admin
scripts/                    db, boundaries, seed, new-city
messages/en.json            every UI string (Russian later: add ru.json)
content/legal/en/           Terms, Privacy, Cookie drafts (markdown, city placeholders)
```

**Rules:** no city names, coordinates or copy in components. Read them from the city config, `messages/*.json` or the database. Never store personal data outside the `pii` schema.

## Cron jobs

Defined in `vercel.json`, served by `app/api/cron/[job]` and protected by `CRON_SECRET`. Times are UTC (Almaty is UTC+5): YouTube sync 03:00, beehiiv reconcile 04:00, plan reminders/expiry/purge 09:00, pruning 04:30 Almaty; fraud scan and IndexNow catch-up hourly. Hourly crons need a Vercel Pro plan.

## Branches

Work goes straight to `main`.
