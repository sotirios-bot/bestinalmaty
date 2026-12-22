import { and, eq, inArray, notInArray, sql as dsql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import type { PgDatabase } from "drizzle-orm/pg-core";
import postgres from "postgres";
import { CATEGORIES } from "@/config/categories";
import type { CityConfig } from "@/config/cities/schema";
import { neighbourhoodList, neighbourhoodTexts } from "@/content";
import { bboxToEwkt } from "@/lib/geo/bbox";
import { categories, cities, cityCategories } from "./schema/public";

/**
 * Mirrors city configs and the category master list into the database.
 * Idempotent. New city/category pairs get `enabled` from the config; existing
 * pairs keep whatever an admin set, unless `resetCategoryToggles` is true.
 */
export async function syncCities(
  url: string,
  configs: readonly CityConfig[],
  opts: SyncOptions = {},
) {
  const client = postgres(url, { max: 1, onnotice: () => {} });
  try {
    await syncCitiesWith(drizzle(client), configs, opts);
  } finally {
    await client.end();
  }
}

interface SyncOptions {
  resetCategoryToggles?: boolean;
  /** Create/update the curated neighbourhoods from content/. Default true. */
  neighbourhoods?: boolean;
}

/** Same, on an open Drizzle connection (used by the local preview database). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function syncCitiesWith(db: PgDatabase<any, any, any>, configs: readonly CityConfig[], opts: SyncOptions = {}) {
  {
    await db.transaction(async (tx) => {
      for (const c of CATEGORIES) {
        await tx
          .insert(categories)
          .values({ key: c.key, schemaType: c.schemaType, sort: c.sort })
          .onConflictDoUpdate({ target: categories.key, set: { schemaType: c.schemaType, sort: c.sort } });
      }
      const categoryRows = await tx.select({ id: categories.id, key: categories.key }).from(categories);

      for (const city of configs) {
        const [row] = await tx
          .insert(cities)
          .values({
            slug: city.slug,
            name: { [city.defaultLocale]: city.name },
            domain: city.domain,
            timezone: city.timezone,
            bounds: bboxToEwkt(city.bounds),
          })
          .onConflictDoUpdate({
            target: cities.slug,
            set: {
              name: dsql`${cities.name} || excluded.name`,
              domain: city.domain,
              timezone: city.timezone,
              bounds: bboxToEwkt(city.bounds),
            },
          })
          .returning({ id: cities.id });

        for (const cat of categoryRows) {
          const enabled = (city.categories as string[]).includes(cat.key);
          const insert = tx.insert(cityCategories).values({ cityId: row.id, categoryId: cat.id, enabled });
          await (opts.resetCategoryToggles
            ? insert.onConflictDoUpdate({ target: [cityCategories.cityId, cityCategories.categoryId], set: { enabled } })
            : insert.onConflictDoNothing());
        }

        const areas = opts.neighbourhoods === false ? [] : neighbourhoodList(city.slug);
        if (areas.length) {
          // Shapes are Voronoi cells around each centre, clipped to a box around the city
          // centre: rough on purpose ("estimated"). Hand-drawn shapes are never overwritten.
          const [cx, cy] = city.map.center;
          const [w, s, e, n] = [Math.max(city.bounds[0], cx - 0.2), Math.max(city.bounds[1], cy - 0.13), Math.min(city.bounds[2], cx + 0.2), Math.min(city.bounds[3], cy + 0.13)];
          const values = dsql.join(
            areas.map((a) => {
              // Name and intro in every language that has a translation (English is the fallback).
              const texts = Object.entries(neighbourhoodTexts(city.slug, a.slug));
              const name = Object.fromEntries([[city.defaultLocale, a.name], ...texts.map(([l, x]) => [l, x!.name])]);
              const intro = Object.fromEntries([[city.defaultLocale, a.note], ...texts.map(([l, x]) => [l, x!.note])]);
              return dsql`(${a.slug}::text, ${JSON.stringify(name)}::jsonb, ${JSON.stringify(intro)}::jsonb, ST_SetSRID(ST_MakePoint(${a.lng}::float8, ${a.lat}::float8), 4326))`;
            }),
            dsql`, `,
          );
          await tx.execute(dsql`
            WITH env AS (SELECT ST_MakeEnvelope(${w}::float8, ${s}::float8, ${e}::float8, ${n}::float8, 4326) AS g),
                 pts (slug, name, intro, pt) AS (VALUES ${values}),
                 cells AS (SELECT (ST_Dump(ST_VoronoiPolygons(ST_Collect(pt), 0, (SELECT g FROM env)))).geom AS cell FROM pts)
            INSERT INTO neighbourhoods (id, city_id, slug, name, intro, geom, geom_source)
            SELECT gen_random_uuid(), ${row.id}::uuid, p.slug, p.name, p.intro, ST_Multi(ST_Intersection(c.cell, env.g)), 'estimated'
            FROM pts p JOIN cells c ON ST_Contains(c.cell, p.pt) CROSS JOIN env
            ON CONFLICT (city_id, slug) DO UPDATE SET
              name = neighbourhoods.name || excluded.name,
              intro = neighbourhoods.intro || excluded.intro,
              geom = CASE WHEN neighbourhoods.geom_source = 'estimated' THEN excluded.geom ELSE neighbourhoods.geom END`);
          await tx.execute(dsql`SELECT reassign_listing_neighbourhoods(${row.id}::uuid)`);
        }
      }

      // Categories removed from the master list are disabled everywhere (rows kept for history).
      const keys = CATEGORIES.map((c) => c.key);
      const stale = await tx.select({ id: categories.id }).from(categories).where(notInArray(categories.key, keys));
      if (stale.length) {
        await tx
          .update(cityCategories)
          .set({ enabled: false })
          .where(and(inArray(cityCategories.categoryId, stale.map((s) => s.id)), eq(cityCategories.enabled, true)));
      }
    });
  }
}
