import { z } from "zod";

export const SUPPORTED_LOCALES = ["en", "ru", "zh", "kk"] as const;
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
    /** The city's name in other languages (e.g. ru: "Алматы"). Falls back to `name`. */
    localNames: z.partialRecord(z.enum(SUPPORTED_LOCALES), z.string().min(1)).default({}),
    brandName: z.string().min(1),
    /** Production apex domain, without protocol or www. */
    domain: z.string().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/),
    /** Extra hostnames that serve this city (e.g. www., staging). */
    aliases: z.array(z.string()).default([]),
    defaultLocale: z.enum(SUPPORTED_LOCALES),
    locales: z.array(z.enum(SUPPORTED_LOCALES)).min(1),
    currency: z.literal("KZT"),
    /**
     * Our WhatsApp number, the only way to reach us: the full number in digits
     * with the country code, e.g. "77001234567". Businesses send their video
     * brief here.
     */
    whatsapp: tbd(z.string().regex(/^\d{10,15}$/, "Digits only, with the country code")),
    timezone: z.string().min(1),
    /** Google Maps camera. `center` is downtown: distances to sights are measured from it. */
    map: z.object({
      center: lngLat,
      zoom: z.number().min(0).max(22),
    }),
    /** [west, south, east, north] */
    bounds: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    brandColor: hexColor,
    accentColor: hexColor,
    /** Our YouTube channel's name, as it appears on YouTube. */
    channelName: z.string().min(1),
    /** The channel's @handle as we write it on the site: "Latest video from @Bestinkz". */
    channelHandle: z.string().startsWith("@"),
    /**
     * The channel ID (UC…) for the channel's public video feed: new uploads show
     * on the site by themselves. An @handle is not enough for the feed.
     */
    youtubeChannelId: tbd(z.string()),
    social: z.object({
      youtube: tbd(z.url()),
      tiktok: tbd(z.url()),
      beehiiv: tbd(z.url()),
      instagram: tbd(z.url()),
    }),
    /** The company that owns and runs the site: the footer, legal pages, contact page and structured data. */
    legalEntity: z.object({
      name: z.string().min(1),
      /** Company registration number, as the company publishes it. */
      registration: z.string().min(1),
      address: z.string().min(1),
      url: z.url(),
      email: z.email(),
    }),
    /** The partner named in the footer ("in partnership with ..."). Its name shows as plain text until its link is set. */
    partner: z.object({ name: z.string().min(1), url: tbd(z.url()) }).nullable(),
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
