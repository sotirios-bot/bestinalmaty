import "server-only";
import type { SQL } from "drizzle-orm";
import { getDb, hasDatabase } from "@/db/client";

let warned = false;

/**
 * Without DATABASE_URL (a first local run, a CI step that only checks the
 * build, or a Vercel project before its database is connected), reads return
 * nothing so pages render their empty states instead of crashing. Listings and
 * forms that save data need the database.
 */
function noDatabase(): boolean {
  if (hasDatabase()) return false;
  if (!warned) {
    warned = true;
    console.warn(
      process.env.VERCEL_ENV === "production"
        ? "[db] DATABASE_URL is not set: the site runs without listings, and forms that save data won't work until a database is connected. See docs/OPEN_ITEMS.md."
        : "[db] DATABASE_URL is not set: pages render without data. See README → Local preview.",
    );
  }
  return true;
}

/** Runs raw SQL on the public database and returns typed rows. */
export async function rows<T>(query: SQL): Promise<T[]> {
  if (noDatabase()) return [];
  return (await getDb().execute(query)) as unknown as T[];
}

export async function one<T>(query: SQL): Promise<T | undefined> {
  return (await rows<T>(query))[0];
}
