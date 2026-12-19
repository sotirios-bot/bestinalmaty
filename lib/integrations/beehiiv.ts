import "server-only";

/**
 * beehiiv API v2. Without BEEHIIV_API_KEY (development, previews) calls are
 * skipped and subscribers count as active, so voting can be tested locally.
 * Production refuses to run without it.
 */
const API = "https://api.beehiiv.com/v2";

export type BeehiivStatus = "active" | "validating" | "pending" | "inactive" | "invalid" | "not_configured";

function config(publicationId: string | null) {
  const key = process.env.BEEHIIV_API_KEY;
  if (!key || !publicationId) {
    if (process.env.VERCEL_ENV === "production") throw new Error("beehiiv is not configured (BEEHIIV_API_KEY / beehiivPublicationId)");
    return null;
  }
  return { key, publicationId };
}

/** Subscribes (or reactivates) an email. Returns the subscriber id and status. */
export async function subscribe(publicationId: string | null, email: string, source: string): Promise<{ id: string | null; status: BeehiivStatus }> {
  const c = config(publicationId);
  if (!c) return { id: null, status: "not_configured" };
  const res = await fetch(`${API}/publications/${c.publicationId}/subscriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      reactivate_existing: true,
      send_welcome_email: true,
      utm_source: source,
      utm_medium: "website",
      referring_site: source,
    }),
  });
  if (!res.ok) throw new Error(`beehiiv subscribe failed: ${res.status}`);
  const json = (await res.json()) as { data?: { id?: string; status?: BeehiivStatus } };
  return { id: json.data?.id ?? null, status: json.data?.status ?? "pending" };
}

/** Current status for an email, or "inactive" when not found. */
export async function statusByEmail(publicationId: string | null, email: string): Promise<BeehiivStatus> {
  const c = config(publicationId);
  if (!c) return "not_configured";
  const res = await fetch(`${API}/publications/${c.publicationId}/subscriptions/by_email/${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${c.key}` },
  });
  if (res.status === 404) return "inactive";
  if (!res.ok) throw new Error(`beehiiv lookup failed: ${res.status}`);
  const json = (await res.json()) as { data?: { status?: BeehiivStatus } };
  return json.data?.status ?? "inactive";
}

/** Statuses that keep voting rights. "validating"/"pending" are new sign-ups beehiiv is still checking. */
export function allowsVoting(status: string | null | undefined): boolean {
  return status === "active" || status === "validating" || status === "pending" || status === "not_configured";
}
