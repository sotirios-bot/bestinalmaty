# Best in Almaty

A simple travel guide to Almaty from the **Best in Kazakhstan** YouTube channel. The site's job is to promote the channel: guides for visitors, the latest videos, and a page where businesses can order a video about their place.

No database, no accounts, no sign-up.

## Preview

In PowerShell, in the repo folder:

```powershell
git pull
pnpm install
pnpm dev
```

Then open http://localhost:3000 (Russian: /ru, Chinese: /zh).

## What's on the site

- **Guides:** First-time guide, Things to do, Day trips, Where to stay (with the neighbourhoods), Getting around. Only what is unique to Almaty: nothing that is the same all over Kazakhstan (visas, money, SIM cards, phrases).
- **Videos:** the channel's newest Shorts only, from YouTube's public feed of the channel's Shorts (`youtubeChannelId` in the city config). Long videos are left out. They update by themselves every 15 minutes.
- **Advertise with us:** two video packages (a dedicated video plus 2 Reels / Shorts, or 2 Reels / Shorts). The brief form opens WhatsApp with the brief written out. Nothing is stored on the site.
- **Contact:** WhatsApp for briefs (`whatsapp` in the city config). The footer, the contact page and the legal pages show the company behind the site, XYZ Lab Pte. Ltd. (`legalEntity`), with a link to xyzlab.com.
- **Languages:** English at the root, Russian at `/ru`, Simplified Chinese at `/zh`. Every UI string is in `messages/{en,ru,zh}.json`; guide text is in `content/almaty/` (English) and `content/almaty/{ru,zh}/`.

Open items and TBDs: [`docs/OPEN_ITEMS.md`](docs/OPEN_ITEMS.md). Analytics and consent: [`docs/ANALYTICS.md`](docs/ANALYTICS.md).

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Google Maps · Vercel (fra1).

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm typecheck` / `lint` | Type and lint checks |
| `pnpm test` | Unit tests |
| `pnpm indexnow` | Tells Bing, Yandex and others about every page in the sitemap (needs `INDEXNOW_KEY`) |

## How the code is organised

```
proxy.ts                    /contact → /en/contact (internal); /ru and /zh keep their prefix
app/[locale]/               all pages
config/cities/almaty.ts     the site's settings: WhatsApp number, YouTube channel, map (validated with zod)
content/almaty/             guide text and facts (sights, metro and buses, photos)
messages/                   every UI string, one file per language
content/legal/en/           Terms and Privacy drafts (for the lawyer)
app/robots.txt, sitemap.xml, llms.txt   discovery files
```

**Rules:** never invent facts, prices or numbers. No alcohol, massage or adult content.

## Branches

Work goes straight to `main`.
