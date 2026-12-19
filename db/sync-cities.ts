import { and, eq, inArray, notInArray, sql as dsql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import type { PgDatabase } from "drizzle-orm/pg-core";
import postgres from "postgres";
import { CATEGORIES } from "@/config/categories";
import type { CityConfig } from "@/config/cities/schema";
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
  opts: { resetCategoryToggles?: boolean } = {},
) {
  const client = postgres(url, { max: 1, onnotice: () => {} });
  try {
    await syncCitiesWith(drizzle(client), configs, opts);
  } finally {
    await client.end();
  }
}

/** Same, on an open Drizzle connection (used by the local preview database). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function syncCitiesWith(db: PgDatabase<any, any, any>, configs: readonly CityConfig[], opts: { resetCategoryToggles?: boolean } = {}) {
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
