# Best in Almaty

## Preview

No database needed. In PowerShell, in the repo folder:

```powershell
git pull
pnpm install
pnpm dev
```

Then open http://localhost:3000. Without `DATABASE_URL`, `pnpm dev` creates a small built-in database in `.preview-db/` (PGlite, nothing to install) filled with fictional demo places and areas. Delete that folder to start fresh. With `DATABASE_URL` set, your own database is used instead.

Sign-in links are printed in the terminal. Admin email in the preview: `admin@example.com` (open `/admin`).

## What it is

A guide to Almaty's hospitality, travel and tourism places: categories, neighbourhoods with a map, the Best in Kazakhstan videos, and business listings built to be found by AI assistants.

- **Open items / TBDs:** [`docs/OPEN_ITEMS.md`](docs/OPEN_ITEMS.md)
- **Analytics and consent:** [`docs/ANALYTICS.md`](docs/ANALYTICS.md)
- **Where the data comes from:** [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md)

## How it works

- **Places** are listed by category and neighbourhood, verified (paid) businesses first, then A–Z.
- **Businesses** add a place at `/list`. The email is asked at the last step and confirmed by a link. They sign in the same way (email link, no password).
- **Claims** of an existing place go to the team as a message. We check by hand, then type the owner's email on the listing in `/admin/listings`.
- **Admin** is four pages: Review, Listings, Videos, Messages. Anyone whose email is in `ADMIN_EMAILS` signs in with an email link.
- **Videos** come from the YouTube channel once a day (or "Sync videos now" in admin).
- **Neighbourhoods** are a curated list with approximate areas.
- **Languages:** English now. Every string is in `messages/en.json`; add `ru.json` and `"ru"` to the city's `locales` for Russian (served under `/ru`).

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Postgres + PostGIS (Neon) · Drizzle ORM · Vercel.

## With a real database

Requirements: Node 22+, pnpm 10, and Postgres 16 with PostGIS 3. Copy `.env.example` to `.env.local`, set `DATABASE_URL`, then:

```bash
pnpm db:setup
```

```bash
pnpm dev
```

`pnpm seed:demo` adds fictional demo content to a local database (`--remove` deletes it).

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm typecheck` / `lint` | Type and lint checks |
| `pnpm test` | Unit tests; database tests too when `TEST_DATABASE_URL` points at a disposable PostGIS database |
| `pnpm db:generate` | Create migrations after changing `db/schema/*` |
| `pnpm db:setup` | Apply migrations and sync the city config into the database |
| `pnpm seed:import` | Google Places + 2GIS: confirmed places go to `/admin/review` (needs `SEED_TERMS_APPROVED=yes`, see docs/DATA_SOURCES.md) |
| `pnpm seed:demo` | Fictional demo content for a local database |

## How the code is organised

```
proxy.ts                    /about → /en/about (internal), /ru/... when Russian is on
app/[locale]/               all pages
config/cities/almaty.ts     the site's settings (validated with zod)
config/categories.ts        category master list
content/almaty/             category subtitles and FAQs
db/schema/public.ts         public data (no personal data)
db/schema/pii.ts            personal data, own connection + migrations
app/api/                    PayPro webhook, YouTube cron, search index, badge
app/robots.txt, sitemap.xml, llms.txt   discovery files
messages/en.json            every UI string
content/legal/en/           Terms and Privacy drafts
```

**Rules:** never store personal data outside the `pii` schema. Never invent business data.

## Cron

One job: YouTube sync, daily at 03:00 Almaty (`vercel.json`, `app/api/cron/[job]`, protected by `CRON_SECRET`).

## Branches

Work goes straight to `main`.
