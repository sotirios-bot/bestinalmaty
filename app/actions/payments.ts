"use server";

import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { listings } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { ownerSession } from "@/lib/auth/guards";
import { requestCity, siteUrl } from "@/lib/city/request";
import { cityId } from "@/lib/data/city";
import { isOwner } from "@/lib/listings/service";
import { checkoutUrl } from "@/lib/payments/paypro";

/** Builds the PayPro hosted-checkout link for a yearly Verified plan. */
export async function startCheckoutAction(listingId: string): Promise<ActionResult<{ url: string; value: number }>> {
  const session = await ownerSession();
  if (!session) return { ok: false, error: "signin_required" };
  const city = await requestCity();
  const productId = process.env.PAYPRO_PRODUCT_ID;
  if (!productId || !city.paidPriceKZT || !process.env.PAYPRO_IPN_SECRET) return { ok: false, error: "payment_unavailable" };
  if (!(await isOwner(session.person.id, listingId))) return { ok: false, error: "forbidden" };
  const [l] = await getDb()
    .select({ id: listings.id, status: listings.status })
    .from(listings)
    .where(and(eq(listings.id, listingId), eq(listings.cityId, await cityId(city.slug))))
    .limit(1);
  if (!l || !["live", "seeded"].includes(l.status)) return { ok: false, error: "not_live" };
  return {
    ok: true,
    value: city.paidPriceKZT,
    url: checkoutUrl({
      productId,
      listingId,
      ownerId: session.person.id,
      email: session.person.email,
      returnUrl: await siteUrl(city, "/dashboard?paid=1"),
      testMode: process.env.VERCEL_ENV !== "production",
    }),
  };
}
