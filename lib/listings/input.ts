import { z } from "zod";
import { normaliseKzPhone } from "@/lib/content/phone";
import { checkContent, type RuleHit } from "@/lib/content/rules";

/** The hidden category used when the owner types their own (admin re-files it). */
export const OTHER_CATEGORY = "other";

/** One opening-hours slot. weekday 0 = Monday. */
export const hoursSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  opens: z.string().regex(/^\d{2}:\d{2}$/),
  closes: z.string().regex(/^\d{2}:\d{2}$/),
});

export const listingInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categoryKey: z.string().min(1),
  /** Required when categoryKey is "other". */
  otherCategory: z.string().trim().max(60).optional().default(""),
  shortDescription: z.string().trim().max(300).optional().default(""),
  address: z.string().trim().min(4).max(200),
  lat: z.number(),
  lng: z.number(),
  phone: z.string().trim().max(40).optional().default(""),
  website: z.string().trim().max(300).optional().default(""),
  whatsapp: z.string().trim().max(40).optional().default(""),
  bestFor: z.string().trim().max(120).optional().default(""),
  starRating: z.number().int().min(1).max(5).nullable().optional(),
  priceLevel: z.number().int().min(1).max(4).nullable().optional(),
  hours: z.array(hoursSchema).max(21).optional().default([]),
});

export type ListingInput = z.infer<typeof listingInputSchema>;

export interface CleanListing {
  name: string;
  categoryKey: string;
  /** What the owner typed when they chose "Other". */
  requestedCategory: string | null;
  shortDescription: string;
  bestFor: string;
  address: string;
  lat: number;
  lng: number;
  phone: string | null;
  website: string | null;
  whatsapp: string | null;
  starRating: number | null;
  priceLevel: number | null;
  hours: { weekday: number; opens: string; closes: string }[];
}

export type ListingErrors = Partial<Record<"name" | "category" | "otherCategory" | "address" | "location" | "phone" | "whatsapp" | "website" | "shortDescription" | "content", string>>;

export function normaliseWebsite(raw: string | null | undefined): string | null | "invalid" {
  const v = (raw ?? "").trim();
  if (!v) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".")) return "invalid";
    return url.toString();
  } catch {
    return "invalid";
  }
}

/**
 * Validates and normalises an owner-submitted listing: required fields, the pin
 * inside the city's bounds, a +7 phone, a real URL and the content rules.
 * Returns error keys (i18n: wizard.errors.*) or the clean value.
 */
export function validateListing(
  input: unknown,
  ctx: { bounds: [number, number, number, number]; categories: readonly string[] },
): { ok: true; value: CleanListing; hits: RuleHit[] } | { ok: false; errors: ListingErrors; hits: RuleHit[] } {
  const parsed = listingInputSchema.safeParse(input);
  const errors: ListingErrors = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const f = String(issue.path[0]);
      if (f === "name") errors.name = "name_required";
      else if (f === "categoryKey") errors.category = "category_required";
      else if (f === "address") errors.address = "address_required";
      else if (f === "lat" || f === "lng") errors.location = "outside_city";
      else if (f === "shortDescription") errors.shortDescription = "too_long";
    }
    return { ok: false, errors, hits: [] };
  }
  const v = parsed.data;
  const other = v.categoryKey === OTHER_CATEGORY;
  if (!other && !ctx.categories.includes(v.categoryKey)) errors.category = "category_required";
  if (other && v.otherCategory.length < 2) errors.otherCategory = "other_required";
  const [w, s, e, n] = ctx.bounds;
  if (!(v.lng >= w && v.lng <= e && v.lat >= s && v.lat <= n)) errors.location = "outside_city";
  const phone = v.phone ? normaliseKzPhone(v.phone) : null;
  if (v.phone && !phone) errors.phone = "phone_invalid";
  const whatsapp = v.whatsapp ? normaliseKzPhone(v.whatsapp) : null;
  if (v.whatsapp && !whatsapp) errors.whatsapp = "phone_invalid";
  const website = normaliseWebsite(v.website);
  if (website === "invalid") errors.website = "website_invalid";
  const hits = checkContent({ name: v.name, shortDescription: v.shortDescription, bestFor: v.bestFor, otherCategory: v.otherCategory, address: v.address, website: v.website });
  if (hits.length) errors.content = "content_rules";
  if (Object.keys(errors).length) return { ok: false, errors, hits };
  return {
    ok: true,
    hits,
    value: {
      name: v.name,
      categoryKey: v.categoryKey,
      requestedCategory: other ? v.otherCategory : null,
      shortDescription: v.shortDescription,
      bestFor: v.bestFor,
      address: v.address,
      lat: v.lat,
      lng: v.lng,
      phone,
      website: website as string | null,
      whatsapp,
      starRating: v.categoryKey === "hotels" ? (v.starRating ?? null) : null,
      priceLevel: v.priceLevel ?? null,
      hours: v.hours,
    },
  };
}

const TRANSLIT: Record<string, string> = {
  а: "a", ә: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", і: "i", к: "k", қ: "q",
  л: "l", м: "m", н: "n", ң: "n", о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "u", ф: "f", х: "kh", һ: "h",
  ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

/** URL slug from a name (Cyrillic and Kazakh letters transliterated). */
export function slugify(name: string): string {
  const latin = name
    .toLowerCase()
    .split("")
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
  return latin.replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "place";
}
