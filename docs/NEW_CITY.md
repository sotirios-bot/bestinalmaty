# How to launch a new city

A new city is a config file plus a domain, with no rebuild of the code. Example: Best in Astana.

> This guide is a first version from M1. Map, seeding and launch steps are completed in later milestones (M2, M3, M10).

## 1. Generate the config

```bash
pnpm new-city --slug astana --name Astana --domain bestinastana.com --center 71.4304,51.1282 --bounds 71.2,51.0,71.7,51.3 --timezone Asia/Almaty
```

This creates `config/cities/astana.ts`, registers it in `config/cities/index.ts`, and creates `data/astana/`.
The `--center` and `--bounds` values above are rough examples; use the real city centre and bounding box.

## 2. Fill in the config

Open `config/cities/astana.ts` and set every `null` (TBD) value you have: price, social links, contact email, YouTube channel, beehiiv publication, GTM/GA4 IDs. Adjust `categories` and the map camera (`map.flyoverFrom` sets where the opening flyover starts).
The build validates the file; a mistake fails the build with a readable message.

## 3. Boundaries (from M2)

```bash
pnpm boundaries:fetch --city astana
```

Review `data/astana/boundary-report.md` and hand-edit `data/astana/neighbourhoods.geojson` where OpenStreetMap is missing microdistricts.

## 4. Database

```bash
pnpm db:sync-cities
```

## 5. Domain

In the Vercel project: add `bestinastana.com` and `www.bestinastana.com`. Requests to that host are served by the new config automatically (`proxy.ts`).

## 6. Check

- Open a preview with `?city=astana` (works outside production only).
- Legal pages show the right brand and entity.
- Run `pnpm lhci` against the preview.
