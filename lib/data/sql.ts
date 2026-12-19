import "server-only";
import type { SQL } from "drizzle-orm";
import { getDb, hasDatabase } from "@/db/client";

let warned = false;

/**
 * Without DATABASE_URL (a first local run, or a CI step that only checks the
 * build), reads return nothing so pages render their empty states instead of
 * crashing. Production always needs a database.
 */
function noDatabase(): boolean {
  if (hasDatabase()) return false;
  if (process.env.VERCEL_ENV === "production") throw new Error("DATABASE_URL is not set");
  if (!warned) {
    warned = true;
    console.warn("[db] DATABASE_URL is not set: pages render without data. See README → Local preview.");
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
