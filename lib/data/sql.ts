import "server-only";
import type { SQL } from "drizzle-orm";
import { getDb } from "@/db/client";

/** Runs raw SQL on the public database and returns typed rows. */
export async function rows<T>(query: SQL): Promise<T[]> {
  return (await getDb().execute(query)) as unknown as T[];
}

export async function one<T>(query: SQL): Promise<T | undefined> {
  return (await rows<T>(query))[0];
}
