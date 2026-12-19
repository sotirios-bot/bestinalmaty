import "server-only";
import { sql } from "drizzle-orm";
import { del } from "@vercel/blob";
import { getDb } from "@/db/client";
import type { CityConfig } from "@/config/cities";
import { getEmailProvider } from "@/lib/email";
import { planReminderEmail } from "@/lib/email/templates";
import { ownerEmails } from "@/lib/listings/owners";
import { staticOrigin } from "@/lib/seo/site";

const DAY = 86400_000;
const PURGE_AFTER_DAYS = 90;

export type ReminderKind = "14d" | "3d";

/** Which reminder (if any) is due for a plan ending at `paidUntil`. */
export function reminderDue(paidUntil: Date, now: Date): ReminderKind | null {
  const left = paidUntil.getTime() - now.getTime();
  if (left <= 0) return null;
  if (left <= 3 * DAY) return "3d";
  if (left <= 14 * DAY) return "14d";
  return null;
}

async function deleteBlobs(urls: string[]) {
  if (!urls.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(urls);
  } catch (err) {
    console.error("[blob delete]", err);
  }
}

/**
 * Daily: renewal/expiry reminders (14 and 3 days), downgrade on expiry, purge
 * hidden paid content after 90 days, delete claim evidence 90 days after the decision.
 */
export async function runPlanJobs(city: CityConfig, now = new Date()) {
  const db = getDb();
  const origin = staticOrigin(city);
  const dashboard = `${origin}/dashboard`;
  const out = { reminders: 0, expired: 0, purged: 0, evidenceDeleted: 0 };

  const paid = (await db.execute(sql`
    SELECT l.id, l.name, l.paid_until AS "paidUntil",
      EXISTS (SELECT 1 FROM payments p WHERE p.listing_id = l.id AND p.paypro_subscription_id IS NOT NULL AND p.status = 'paid'
        AND NOT EXISTS (SELECT 1 FROM payments q WHERE q.listing_id = l.id AND q.created_at > p.created_at AND q.status IN ('cancelled','refunded'))) AS renews
    FROM listings l JOIN cities c ON c.id = l.city_id AND c.slug = ${city.slug}
    WHERE l.tier = 'paid' AND l.paid_until IS NOT NULL`)) as unknown as { id: string; name: string; paidUntil: Date | string; renews: boolean }[];

  for (const l of paid) {
    const until = new Date(l.paidUntil);
    if (until.getTime() <= now.getTime()) {
      await db.execute(sql`UPDATE listings SET tier = 'free', paid_hidden_at = ${now.toISOString()} WHERE id = ${l.id}`);
      const sent = (await db.execute(sql`INSERT INTO plan_reminders (listing_id, kind, period_end) VALUES (${l.id}, 'expired', ${until.toISOString()}) ON CONFLICT DO NOTHING RETURNING 1`)) as unknown as unknown[];
      if (sent.length) for (const to of await ownerEmails(l.id)) await getEmailProvider().send(planReminderEmail(city, to, l.name, "expired", false, dashboard));
      out.expired++;
      continue;
    }
    const kind = reminderDue(until, now);
    if (!kind) continue;
    const sent = (await db.execute(sql`INSERT INTO plan_reminders (listing_id, kind, period_end) VALUES (${l.id}, ${kind}, ${until.toISOString()}) ON CONFLICT DO NOTHING RETURNING 1`)) as unknown as unknown[];
    if (!sent.length) continue;
    for (const to of await ownerEmails(l.id)) await getEmailProvider().send(planReminderEmail(city, to, l.name, kind, l.renews, dashboard));
    out.reminders++;
  }

  // Purge paid content hidden for 90+ days (unless the plan came back).
  const cutoff = new Date(now.getTime() - PURGE_AFTER_DAYS * DAY);
  const stale = (await db.execute(sql`
    SELECT l.id FROM listings l JOIN cities c ON c.id = l.city_id AND c.slug = ${city.slug}
    WHERE l.tier = 'free' AND l.paid_hidden_at IS NOT NULL AND l.paid_hidden_at < ${cutoff.toISOString()}`)) as unknown as { id: string }[];
  for (const { id } of stale) {
    const photos = (await db.execute(sql`SELECT url FROM listing_photos WHERE listing_id = ${id}`)) as unknown as { url: string }[];
    const logo = (await db.execute(sql`SELECT logo_url AS url FROM listing_profiles WHERE listing_id = ${id} AND logo_url IS NOT NULL`)) as unknown as { url: string }[];
    await deleteBlobs([...photos, ...logo].map((p) => p.url).filter((u) => u.includes("blob.vercel-storage.com")));
    await db.execute(sql`DELETE FROM listing_photos WHERE listing_id = ${id}`);
    await db.execute(sql`DELETE FROM listing_faqs WHERE listing_id = ${id}`);
    await db.execute(sql`DELETE FROM listing_profiles WHERE listing_id = ${id}`);
    await db.execute(sql`UPDATE listings SET paid_hidden_at = NULL WHERE id = ${id}`);
    out.purged++;
  }

  // Claim evidence: deleted 90 days after the decision.
  const evidence = (await db.execute(sql`
    SELECT k.id, k.evidence_path AS path FROM claims k JOIN listings l ON l.id = k.listing_id JOIN cities c ON c.id = l.city_id AND c.slug = ${city.slug}
    WHERE k.evidence_path IS NOT NULL AND k.reviewed_at IS NOT NULL AND k.reviewed_at < ${cutoff.toISOString()}`)) as unknown as { id: string; path: string }[];
  await deleteBlobs(evidence.map((e) => e.path));
  for (const e of evidence) {
    await db.execute(sql`UPDATE claims SET evidence_path = NULL WHERE id = ${e.id}`);
    out.evidenceDeleted++;
  }
  return out;
}
