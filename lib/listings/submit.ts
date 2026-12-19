import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { wizardDrafts } from "@/db/schema/public";
import type { CityConfig } from "@/config/cities/schema";
import { categoriesFor, cityId } from "@/lib/data/city";
import { validateListing, type CleanListing, type ListingErrors } from "./input";
import { createOwnerListing, findSimilarListings, isDuplicate, type DuplicateCandidate } from "./service";

export type CheckResult =
  | { ok: true; value: CleanListing }
  | { ok: false; error: "invalid"; errors: ListingErrors; rules?: string[] }
  | { ok: false; error: "duplicate"; duplicate: DuplicateCandidate };

/** Every automatic check a new listing must pass: rules, city bounds, categories, duplicates. */
export async function checkNewListing(city: CityConfig, raw: unknown): Promise<CheckResult> {
  const cats = await categoriesFor(city);
  const checked = validateListing(raw, { bounds: city.bounds, categories: cats.map((c) => c.key) });
  if (!checked.ok) return { ok: false, error: "invalid", errors: checked.errors, rules: [...new Set(checked.hits.map((h) => h.kind))] };
  const cid = await cityId(city.slug);
  const similar = await findSimilarListings(cid, checked.value.name, { lng: checked.value.lng, lat: checked.value.lat }, true);
  const dup = similar.find(isDuplicate);
  if (dup) return { ok: false, error: "duplicate", duplicate: dup };
  return { ok: true, value: checked.value };
}

/** Creates the listing (pending review) for a verified owner and clears their saved draft. */
export async function createCheckedListing(city: CityConfig, personId: string, value: CleanListing) {
  const cid = await cityId(city.slug);
  const row = await createOwnerListing(cid, personId, value, city.defaultLocale);
  await getDb().delete(wizardDrafts).where(and(eq(wizardDrafts.cityId, cid), eq(wizardDrafts.personId, personId)));
  return row;
}

/** Keeps a listing waiting until its owner clicks the email link. One per person per city. */
export async function holdPendingListing(city: CityConfig, personId: string, listing: unknown) {
  const cid = await cityId(city.slug);
  const db = getDb();
  const data = { pendingSubmit: true, listing } as Record<string, unknown>;
  const [existing] = await db.select({ id: wizardDrafts.id }).from(wizardDrafts).where(and(eq(wizardDrafts.cityId, cid), eq(wizardDrafts.personId, personId))).limit(1);
  if (existing) await db.update(wizardDrafts).set({ step: 99, data }).where(eq(wizardDrafts.id, existing.id));
  else await db.insert(wizardDrafts).values({ cityId: cid, personId, step: 99, data });
}

/** After the email link is clicked: re-run the checks and create the held listing. */
export async function submitPendingListing(city: CityConfig, personId: string, listing: unknown): Promise<{ ok: true; name: string } | { ok: false; duplicate?: string }> {
  const r = await checkNewListing(city, listing);
  if (!r.ok) {
    if (r.error === "duplicate") {
      await getDb().delete(wizardDrafts).where(and(eq(wizardDrafts.cityId, await cityId(city.slug)), eq(wizardDrafts.personId, personId)));
      return { ok: false, duplicate: r.duplicate.slug };
    }
    return { ok: false };
  }
  await createCheckedListing(city, personId, r.value);
  return { ok: true, name: r.value.name };
}
