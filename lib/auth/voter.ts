import "server-only";
import { eq } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { people } from "@/db/schema/pii";
import type { CityConfig } from "@/config/cities/schema";
import { allowsVoting, statusByEmail } from "@/lib/integrations/beehiiv";
import type { Person } from "./people";

const RECHECK_MS = 24 * 3600_000;

/**
 * A person may vote if their email is verified, they're still subscribed to
 * the newsletter, and they're not banned. The beehiiv status is re-checked
 * at most once a day (the webhook and nightly reconcile also update it).
 */
export async function canVote(person: Person, city: CityConfig): Promise<boolean> {
  if (!person.emailVerifiedAt || person.bannedAt) return false;
  let status = person.beehiivStatus;
  const stale = !person.beehiivCheckedAt || Date.now() - person.beehiivCheckedAt.getTime() > RECHECK_MS;
  if (stale) {
    try {
      status = await statusByEmail(city.beehiivPublicationId, person.email);
      await getPiiDb().update(people).set({ beehiivStatus: status, beehiivCheckedAt: new Date() }).where(eq(people.id, person.id));
    } catch {
      // beehiiv unreachable: fall back to the last known status rather than blocking voters.
    }
  }
  return allowsVoting(status);
}
