/**
 * PayPro Global IPN → plan changes, as a pure function so every transition is
 * unit-tested. The DB layer (service.ts) applies the returned effects.
 */

export type IpnKind = "order_charged" | "subscription_charged" | "subscription_charge_failed" | "subscription_terminated" | "subscription_suspended" | "refunded" | "chargeback" | "ignored";

/** PayPro IPN_TYPE_NAME values we act on (others are logged and ignored). */
export const IPN_TYPES: Record<string, IpnKind> = {
  OrderCharged: "order_charged",
  SubscriptionChargeSucceed: "subscription_charged",
  SubscriptionChargeFailed: "subscription_charge_failed",
  SubscriptionTerminated: "subscription_terminated",
  SubscriptionSuspended: "subscription_suspended",
  OrderRefunded: "refunded",
  OrderChargedBack: "chargeback",
};

export interface PlanState {
  tier: "free" | "paid";
  paidUntil: Date | null;
}

export interface IpnEvent {
  kind: IpnKind;
  at: Date;
  amountKZT: number;
  /** Paid period end when PayPro sends it; otherwise one year from the later of now and the current end. */
  periodEnd?: Date | null;
}

export type Effect =
  | { type: "extend"; paidUntil: Date; periodStart: Date; recordPayment: "paid" }
  | { type: "downgrade"; recordPayment: "refunded" | "chargeback" | null; reason: string }
  | { type: "keep_until_end"; reason: string; recordPayment: "failed" | "cancelled" | null }
  | { type: "none" };

const YEAR_MS = 365 * 86400_000;

export function nextPlanState(state: PlanState, ev: IpnEvent): Effect {
  switch (ev.kind) {
    case "order_charged":
    case "subscription_charged": {
      // Renewals stack: paying early adds a year to the current end, never loses days.
      const base = state.paidUntil && state.paidUntil > ev.at ? state.paidUntil : ev.at;
      const paidUntil = ev.periodEnd && ev.periodEnd > base ? ev.periodEnd : new Date(base.getTime() + YEAR_MS);
      return { type: "extend", paidUntil, periodStart: base, recordPayment: "paid" };
    }
    case "refunded":
      return { type: "downgrade", recordPayment: "refunded", reason: "refund" };
    case "chargeback":
      return { type: "downgrade", recordPayment: "chargeback", reason: "chargeback" };
    case "subscription_charge_failed":
      // The paid period already bought stays; expiry handles the downgrade.
      return { type: "keep_until_end", reason: "charge_failed", recordPayment: "failed" };
    case "subscription_terminated":
    case "subscription_suspended":
      return { type: "keep_until_end", reason: ev.kind, recordPayment: "cancelled" };
    default:
      return { type: "none" };
  }
}
