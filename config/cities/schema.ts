import { z } from "zod";
import { CATEGORY_KEYS } from "../categories";

export const SUPPORTED_LOCALES = ["en", "ru", "kk"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Expected a #RRGGBB colour");
const lngLat = z.tuple([
  z.number().min(-180).max(180), // longitude
  z.number().min(-90).max(90), // latitude
]);
/** Optional external value that is still TBD: `null` until the owner supplies it. */
const tbd = <T extends z.ZodTypeAny>(schema: T) => schema.nullable();

export const cityConfigSchema = z
  .object({
    slug: z.string().regex(/^[a-z][a-z0-9]*$/, "Lowercase letters/digits only (used as a route segment)"),
    name: z.string().min(1),
    brandName: z.string().min(1),
    /** Production apex domain, without protocol or www. */
    domain: z.string().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/),
    /** Extra hostnames that serve this city (e.g. www., staging). */
    aliases: z.array(z.string()).default([]),
    defaultLocale: z.enum(SUPPORTED_LOCALES),
    locales: z.array(z.enum(SUPPORTED_LOCALES)).min(1),
    currency: z.literal("KZT"),
    /** Paid plan price per year, in KZT. TBD by the owner. */
    paidPriceKZT: tbd(z.number().int().positive()),
    timezone: z.string().min(1),
    map: z.object({
      center: lngLat,
      zoom: z.number().min(0).max(22),
      pitch: z.number().min(0).max(85),
      bearing: z.number().min(-180).max(180),
      /** Camera start for the flyover (mountains). */
      flyoverFrom: z.object({
        center: lngLat,
        zoom: z.number(),
        pitch: z.number().min(0).max(85),
        bearing: z.number(),
      }),
    }),
    /** [west, south, east, north] */
    bounds: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    districtsGeoJSON: z.string().min(1),
    neighbourhoodsGeoJSON: z.string().min(1),
    categories: z.array(z.enum(CATEGORY_KEYS)).min(1),
    brandColor: hexColor,
    accentColor: hexColor,
    youtubeChannelId: tbd(z.string()),
    /** Videos at or under this length are treated as Shorts and excluded. */
    shortsMaxSeconds: z.number().int().positive(),
    beehiivPublicationId: tbd(z.string()),
    social: z.object({
      youtube: tbd(z.url()),
      tiktok: tbd(z.url()),
      beehiiv: tbd(z.url()),
      instagram: tbd(z.url()),
    }),
    contactEmail: tbd(z.email()),
    legalEntity: z.object({
      name: z.string().min(1),
      address: z.string().min(1),
    }),
    /** Legal pages show a DRAFT banner while true (until the lawyer approves). */
    legalDraft: z.boolean(),
    gtmId: tbd(z.string().regex(/^GTM-[A-Z0-9]+$/)),
    ga4Id: tbd(z.string().regex(/^G-[A-Z0-9]+$/)),
  })
  .superRefine((c, ctx) => {
    if (!c.locales.includes(c.defaultLocale)) {
      ctx.addIssue({ code: "custom", path: ["locales"], message: "locales must include defaultLocale" });
    }
    const [w, s, e, n] = c.bounds;
    if (!(w < e && s < n)) {
      ctx.addIssue({ code: "custom", path: ["bounds"], message: "bounds must be [west, south, east, north]" });
    }
    const [lng, lat] = c.map.center;
    if (lng < w || lng > e || lat < s || lat > n) {
      ctx.addIssue({ code: "custom", path: ["map", "center"], message: "map.center must be inside bounds" });
    }
  });

export type CityConfigInput = z.input<typeof cityConfigSchema>;
export type CityConfig = z.output<typeof cityConfigSchema>;

/** Validates at import time so a bad config fails the build, not production. */
export function defineCity(input: CityConfigInput): CityConfig {
  const result = cityConfigSchema.safeParse(input);
  if (!result.success) {
    throw new Error(
      `Invalid city config "${(input as { slug?: string }).slug ?? "?"}":\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
