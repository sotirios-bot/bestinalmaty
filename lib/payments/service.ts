import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { auditLog, listings, paymentEvents, payments } from "@/db/schema/public";
import type { ParsedIpn } from "./paypro";
import { nextPlanState } from "./state";

export type IpnOutcome = "processed" | "duplicate" | "ignored" | "error";

/**
 * Logs the raw IPN, then applies it once (event_key is unique). Returns what
 * happened; the route answers 200 in every case except bad signatures, so
 * PayPro doesn't retry events we've already stored.
 */
export async function handleIpn(raw: Record<string, string>, ipn: ParsedIpn, signatureOk: boolean): Promise<{ outcome: IpnOutcome; listingId?: string; paidUntil?: Date }> {
  const db = getDb();
  const inserted = await db
    .insert(paymentEvents)
    .values({ eventKey: ipn.eventKey, ipnType: ipn.typeName || "unknown", payload: raw, signatureOk })
    .onConflictDoNothing()
    .returning({ id: paymentEvents.id });
  if (!inserted.length) return { outcome: "duplicate" };
  const eventId = inserted[0].id;
  if (!signatureOk) return { outcome: "error" };
  if (ipn.kind === "ignored" || !ipn.listingId) {
    await db.update(paymentEvents).set({ processedAt: new Date(), error: ipn.listingId ? null : "no listing id" }).where(eq(paymentEvents.id, eventId));
    return { outcome: "ignored" };
  }
  try {
    return await db.transaction(async (tx) => {
      const [l] = await tx.select({ id: listings.id, tier: listings.tier, paidUntil: listings.paidUntil, cityId: listings.cityId }).from(listings).where(eq(listings.id, ipn.listingId!)).for("update");
      if (!l) throw new Error("listing not found");
      const now = new Date();
      const effect = nextPlanState({ tier: l.tier, paidUntil: l.paidUntil }, { kind: ipn.kind, at: now, amountKZT: ipn.amount, periodEnd: ipn.periodEnd });
      let paidUntil: Date | undefined;
      if (effect.type === "extend") {
        paidUntil = effect.paidUntil;
        await tx.update(listings).set({ tier: "paid", paidUntil, paidHiddenAt: null }).where(eq(listings.id, l.id));
        await tx.insert(payments).values({
          listingId: l.id,
          personId: ipn.ownerId ?? "00000000-0000-0000-0000-000000000000",
          payproOrderId: ipn.orderId,
          payproSubscriptionId: ipn.subscriptionId,
          amountKZT: ipn.amount,
          status: "paid",
          periodStart: effect.periodStart,
          periodEnd: paidUntil,
        });
      } else if (effect.type === "downgrade") {
        await tx.update(listings).set({ tier: "free", paidUntil: now, paidHiddenAt: now }).where(eq(listings.id, l.id));
        await tx.execute(sql`UPDATE payments SET status = 'refunded' WHERE paypro_order_id = ${ipn.orderId}`);
      } else if (effect.type === "keep_until_end" && effect.recordPayment) {
        await tx.insert(payments).values({
          listingId: l.id,
          personId: ipn.ownerId ?? "00000000-0000-0000-0000-000000000000",
          payproOrderId: ipn.orderId,
          payproSubscriptionId: ipn.subscriptionId,
          amountKZT: ipn.amount,
          status: effect.recordPayment,
        });
      }
      await tx.insert(auditLog).values({ cityId: l.cityId, action: `payment.${ipn.kind}`, entityType: "listing", entityId: l.id, after: { effect: effect.type, orderId: ipn.orderId, paidUntil } });
      await tx.update(paymentEvents).set({ processedAt: now }).where(eq(paymentEvents.id, eventId));
      return { outcome: "processed" as const, listingId: l.id, paidUntil };
    });
  } catch (err) {
    await db.update(paymentEvents).set({ error: String(err).slice(0, 500) }).where(eq(paymentEvents.id, eventId));
    return { outcome: "error" };
  }
}
