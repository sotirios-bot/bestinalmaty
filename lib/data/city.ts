import "server-only";
import { hasDatabase } from "@/db/client";
import { sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { tags } from "@/lib/cache-tags";
import { one, rows } from "./sql";

/** Database id of a city (synced from config). */
export async function cityId(slug: string): Promise<string> {
  "use cache";
  cacheLife("days");
  const row = await one<{ id: string }>(sql`SELECT id FROM cities WHERE slug = ${slug}`);
  if (!row) throw new Error(`City "${slug}" is not in the database. Run pnpm db:sync-cities.`);
  return row.id;
}

export interface CategoryRow {
  id: string;
  key: string;
  schemaType: string;
  count: number;
}

/** Enabled categories for a city with their public listing counts, in display order. */
export async function enabledCategories(citySlug: string): Promise<CategoryRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.categories(citySlug), tags.listings(citySlug));
  return rows<CategoryRow>(sql`
    SELECT c.id, c.key, c.schema_type AS "schemaType",
      (SELECT count(*)::int FROM listings l JOIN cities ci ON ci.id = l.city_id
        WHERE ci.slug = ${citySlug} AND l.category_id = c.id AND l.status IN ('seeded','live')) AS count
    FROM categories c
    JOIN city_categories cc ON cc.category_id = c.id AND cc.enabled
    JOIN cities ci ON ci.id = cc.city_id AND ci.slug = ${citySlug}
    ORDER BY c.sort`);
}

/**
 * Enabled categories from the database (runtime truth). Before the database is
 * set up, the city config's list is shown with zero counts.
 */
export async function categoriesFor(city: { slug: string; categories: readonly string[] }): Promise<{ key: string; count: number }[]> {
  const rowsFromDb = await enabledCategories(city.slug);
  if (rowsFromDb.length) return rowsFromDb.map((r) => ({ key: r.key, count: r.count }));
  return hasDatabase() ? [] : city.categories.map((key) => ({ key, count: 0 }));
}
