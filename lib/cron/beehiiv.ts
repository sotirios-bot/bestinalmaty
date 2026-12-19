import "server-only";
import { and, arrayContains, eq, isNull, lt, or } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { people } from "@/db/schema/pii";
import type { CityConfig } from "@/config/cities";
import { statusByEmail } from "@/lib/integrations/beehiiv";

/** Re-checks voters' newsletter status so unsubscribed people lose voting rights. Votes already cast stay. */
export async function reconcileBeehiiv(city: CityConfig, limit = 400): Promise<{ skipped?: string; checked: number; changed: number }> {
  if (!process.env.BEEHIIV_API_KEY || !city.beehiivPublicationId) return { skipped: "beehiiv not configured", checked: 0, changed: 0 };
  const db = getPiiDb();
  const dayAgo = new Date(Date.now() - 20 * 3600_000);
  const due = await db
    .select({ id: people.id, email: people.email, status: people.beehiivStatus })
    .from(people)
    .where(and(arrayContains(people.roles, ["voter"]), isNull(people.bannedAt), or(isNull(people.beehiivCheckedAt), lt(people.beehiivCheckedAt, dayAgo))))
    .limit(limit);
  let changed = 0;
  for (const p of due) {
    try {
      const status = await statusByEmail(city.beehiivPublicationId, p.email);
      if (status !== p.status) changed++;
      await db.update(people).set({ beehiivStatus: status, beehiivCheckedAt: new Date() }).where(eq(people.id, p.id));
    } catch (err) {
      console.error("[beehiiv reconcile]", err);
      break; // likely rate limited; continue tomorrow
    }
  }
  return { checked: due.length, changed };
}
