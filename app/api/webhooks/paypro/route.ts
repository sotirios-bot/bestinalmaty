import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getDb } from "@/db/client";
import { listings } from "@/db/schema/public";
import { getPerson } from "@/lib/auth/people";
import { tags } from "@/lib/cache-tags";
import { CITIES } from "@/config/cities";
import { getEmailProvider } from "@/lib/email";
import { receiptEmail } from "@/lib/email/templates";
import { sendPurchase } from "@/lib/integrations/ga4";
import { parseIpn, verifyIpnSignature } from "@/lib/payments/paypro";
import { handleIpn } from "@/lib/payments/service";
import { rows } from "@/lib/data/sql";
import { sql } from "drizzle-orm";

/** PayPro Global IPN endpoint. Raw events are always stored; processing is idempotent. */
export async function POST(req: Request) {
  const secret = process.env.PAYPRO_IPN_SECRET;
  if (!secret) return new Response("payments not configured", { status: 503 });
  const form = new URLSearchParams(await req.text());
  const raw: Record<string, string> = {};
  for (const [k, v] of form) raw[k] = v;
  const ipn = parseIpn(raw);
  const signatureOk = verifyIpnSignature(raw, secret);
  if (ipn.testMode && process.env.VERCEL_ENV === "production" && process.env.PAYPRO_ALLOW_TEST !== "1") {
    return new Response("test IPN ignored", { status: 200 });
  }
  const result = await handleIpn(raw, ipn, signatureOk);
  if (!signatureOk) return new Response("bad signature", { status: 400 });

  if (result.outcome === "processed" && result.listingId) {
    const [l] = await getDb().select({ name: listings.name, cityId: listings.cityId }).from(listings).where(eq(listings.id, result.listingId)).limit(1);
    const [c] = await rows<{ slug: string }>(sql`SELECT slug FROM cities WHERE id = ${l?.cityId}`);
    const city = CITIES.find((x) => x.slug === c?.slug);
    if (city) revalidateTag(tags.listings(city.slug), "max");
    if (city && result.paidUntil && (ipn.kind === "order_charged" || ipn.kind === "subscription_charged")) {
      const owner = ipn.ownerId ? await getPerson(ipn.ownerId) : undefined;
      const to = owner?.email ?? ipn.email;
      if (to) await getEmailProvider().send(receiptEmail(city, to, l.name, ipn.amount, ipn.orderId, result.paidUntil));
      await sendPurchase(city.ga4Id, { transactionId: ipn.orderId, valueKZT: ipn.amount, listingId: result.listingId });
    }
  }
  return new Response("OK", { status: 200 });
}
