import "server-only";
import { sql } from "drizzle-orm";
import type { CityConfig } from "@/config/cities";
import { rows } from "@/lib/data/sql";
import { pingIndexNow } from "@/lib/integrations/indexnow";

/** Hourly catch-up: pings IndexNow for public pages changed in the last 70 minutes. */
export async function indexNowCatchUp(city: CityConfig) {
  const changed = await rows<{ path: string }>(sql`
    SELECT '/p/' || l.slug AS path FROM listings l JOIN cities c ON c.id = l.city_id AND c.slug = ${city.slug}
    WHERE l.status IN ('seeded','live') AND l.updated_at > now() - interval '70 minutes'
    UNION ALL
    SELECT '/videos/' || v.slug FROM videos v JOIN cities c ON c.id = v.city_id AND c.slug = ${city.slug}
    WHERE v.synced_at > now() - interval '70 minutes' AND v.published_at > now() - interval '2 days' AND NOT v.hidden
    LIMIT 10000`);
  await pingIndexNow(city, changed.map((r) => r.path));
  return { pinged: changed.length };
}
