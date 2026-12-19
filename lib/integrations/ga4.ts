import "server-only";

/**
 * GA4 Measurement Protocol (server-side `purchase`). Sent only when the city
 * has a GA4 id and GA4_API_SECRET is set. No personal data: a random client id.
 */
export async function sendPurchase(measurementId: string | null, p: { transactionId: string; valueKZT: number; listingId: string }) {
  const secret = process.env.GA4_API_SECRET;
  if (!measurementId || !secret) return;
  const body = {
    client_id: `server.${p.listingId}`,
    non_personalized_ads: true,
    events: [{ name: "purchase", params: { transaction_id: p.transactionId, value: p.valueKZT, currency: "KZT", items: [{ item_id: "verified_listing_yearly", item_name: "Verified listing (1 year)", price: p.valueKZT, quantity: 1 }] } }],
  };
  try {
    await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurementId)}&api_secret=${encodeURIComponent(secret)}`, { method: "POST", body: JSON.stringify(body) });
  } catch (err) {
    console.error("[ga4] purchase not sent", err);
  }
}
