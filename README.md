# Best in Almaty

An interactive guide to Almaty's hospitality, travel and tourism places: a 3D map, community votes, the Best in Kazakhstan videos, and business listings built to be found by AI assistants.
One codebase serves every city: each city is a config file plus a domain.

- **Plan and architecture:** [`docs/PLAN.md`](docs/PLAN.md)
- **Open items / TBDs:** [`docs/OPEN_ITEMS.md`](docs/OPEN_ITEMS.md)
- **Launching a new city:** [`docs/NEW_CITY.md`](docs/NEW_CITY.md)
- **Analytics and consent:** [`docs/ANALYTICS.md`](docs/ANALYTICS.md)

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
| `pnpm lhci` | Lighthouse CI against a local production build |

## How the code is organised

```
proxy.ts                    host → city, rewrites /about → /almaty/en/about (internal)
app/[city]/[locale]/        all pages; root layout reads city/locale via next/root-params
config/cities/              one file per city (validated with zod at build time)
config/categories.ts        category master list
db/schema/public.ts         public data (no personal data)
db/schema/pii.ts            personal data, own connection + migrations (movable to a KZ host)
lib/                        city, i18n, email, analytics, legal, geo
messages/en.json            every UI string (Russian later: add ru.json)
content/legal/en/           Terms, Privacy, Cookie drafts (markdown, city placeholders)
```

**Rules:** no city names, coordinates or copy in components. Read them from the city config, `messages/*.json` or the database. Never store personal data outside the `pii` schema.

## Branches

One pull request per milestone (see docs/PLAN.md). Never push to `main` directly.
