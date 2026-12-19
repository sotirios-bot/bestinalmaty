import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { getPerson } from "@/lib/auth/people";

/** Email addresses of everyone who manages a listing. */
export async function ownerEmails(listingId: string): Promise<string[]> {
  const owners = (await getDb().execute(sql`SELECT person_id FROM listing_owners WHERE listing_id = ${listingId}`)) as unknown as { person_id: string }[];
  const out: string[] = [];
  for (const o of owners) {
    const p = await getPerson(o.person_id);
    if (p) out.push(p.email);
  }
  return out;
}
