import { hasDatabase } from "@/db/client";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { requestCity } from "@/lib/city/request";
import { localDate } from "@/lib/time";
import { ipHash } from "@/lib/security/crypto";
import { hit } from "@/lib/security/rate-limit";
import { clientIp } from "@/lib/security/request";

const COLUMNS = { view: "views", phone: "clicks_phone", website: "clicks_website", whatsapp: "clicks_whatsapp", social: "clicks_social" } as const;
const UUID = /^[0-9a-f-]{36}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

/**
 * Cookieless first-party counters for the owner dashboard (views and contact
 * clicks per day). No personal data is stored; IP hashes only rate-limit.
 */
export async function POST(req: Request) {
  if (!hasDatabase() || BOT.test(req.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });
  let body: { listingId?: string; kind?: string };
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const col = COLUMNS[body.kind as keyof typeof COLUMNS];
  if (!col || !body.listingId || !UUID.test(body.listingId)) return new Response(null, { status: 400 });
  const ip = ipHash(await clientIp());
  if (!(await hit({ key: `stats:${ip}:${body.listingId}:${body.kind}`, max: 5, windowSeconds: 3600 }))) return new Response(null, { status: 204 });
  const city = await requestCity();
  const day = localDate(new Date(), city.timezone);
  const column = sql.raw(col);
  await getDb().execute(sql`
    INSERT INTO listing_stats_daily (listing_id, day, ${column})
    SELECT id, ${day}::date, 1 FROM listings WHERE id = ${body.listingId}
    ON CONFLICT (listing_id, day) DO UPDATE SET ${column} = listing_stats_daily.${column} + 1`);
  return new Response(null, { status: 204 });
}
