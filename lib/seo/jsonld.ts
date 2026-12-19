import type { CityConfig } from "@/config/cities/schema";
import type { ListingDetail } from "@/lib/data/listings";
import type { NeighbourhoodDetail } from "@/lib/data/neighbourhoods";
import type { VideoDetail } from "@/lib/data/videos";
import { displayScore } from "@/lib/votes/score";

type Json = Record<string, unknown>;

const DAY_URIS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => `https://schema.org/${d}`);

export const siteOrigin = (city: CityConfig) => `https://${city.domain}`;

/** Serialises JSON-LD safely for a <script> tag (no `</script>` breakouts). */
export function jsonLdString(data: Json | Json[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function breadcrumbs(city: CityConfig, items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: siteOrigin(city) + it.path })),
  };
}

export function website(city: CityConfig, description: string): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: city.brandName,
    url: siteOrigin(city),
    description,
    inLanguage: city.defaultLocale,
    publisher: { "@type": "Organization", name: city.legalEntity.name, address: city.legalEntity.address },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${siteOrigin(city)}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Votes are published as interaction counts plus our own score property.
 * Never `aggregateRating`: these are thumbs, not star reviews (brief 10.1).
 */
function voteStats(city: CityConfig, up: number, down: number, score: number | null): Json {
  const out: Json = {
    interactionStatistic: [
      { "@type": "InteractionCounter", interactionType: { "@type": "LikeAction" }, userInteractionCount: up },
      { "@type": "InteractionCounter", interactionType: { "@type": "DislikeAction" }, userInteractionCount: down },
    ],
  };
  const s = displayScore(score);
  if (s != null) {
    out.additionalProperty = [{ "@type": "PropertyValue", name: `${city.brandName} vote score`, value: s, minValue: 0, maxValue: 100 }];
  }
  return out;
}

export function listingJsonLd(city: CityConfig, l: ListingDetail, path: string, opts: { categoryLabel: string; description?: string | null }): Json {
  const url = siteOrigin(city) + path;
  const hours = l.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY_URIS[h.weekday], opens: h.opens.slice(0, 5), closes: h.closes.slice(0, 5) }));
  const data: Json = {
    "@context": "https://schema.org",
    "@type": l.schemaType,
    "@id": `${url}#place`,
    name: l.name,
    url,
    address: { "@type": "PostalAddress", streetAddress: l.address, addressLocality: city.name, addressCountry: "KZ" },
    geo: { "@type": "GeoCoordinates", latitude: Number(l.lat.toFixed(6)), longitude: Number(l.lng.toFixed(6)) },
    ...(l.neighbourhoodName ? { containedInPlace: { "@type": "Place", name: l.neighbourhoodName } } : {}),
    ...(l.phone ? { telephone: l.phone } : {}),
    ...(l.priceLevel ? { priceRange: "₸".repeat(l.priceLevel) } : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    ...(opts.description ? { description: opts.description } : {}),
    additionalType: opts.categoryLabel,
    ...voteStats(city, l.up, l.down, l.score),
  };
  if (l.paidActive) {
    const sameAs = [l.website, ...Object.values(l.socials ?? {})].filter(Boolean);
    if (sameAs.length) data.sameAs = sameAs;
    if (l.logoUrl) data.logo = l.logoUrl;
    if (l.photos.length) data.image = l.photos.map((p) => p.url);
    if (l.amenities?.length) data.amenityFeature = l.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true }));
    const ai = l.aiProfile;
    if (ai?.languages?.length) data.knowsLanguage = ai.languages;
    if (ai?.paymentMethods?.length) data.paymentAccepted = ai.paymentMethods.join(", ");
    if (ai?.signatureItems?.length || ai?.priceExamples?.length) {
      data.makesOffer = [
        ...(ai.signatureItems ?? []).map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Thing", name } })),
        ...(ai.priceExamples ?? []).map((p) => ({ "@type": "Offer", price: p.priceKZT, priceCurrency: "KZT", itemOffered: { "@type": "Thing", name: p.item } })),
      ];
    }
  }
  if (l.videos.length) {
    data.subjectOf = l.videos.map((v) => ({ "@type": "VideoObject", name: v.title, url: `${siteOrigin(city)}/videos/${v.slug}`, embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}` }));
  }
  return data;
}

export function faqJsonLd(faqs: { question: string; answer: string }[]): Json | null {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function itemList(city: CityConfig, name: string, items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: siteOrigin(city) + it.path })),
  };
}

export function neighbourhoodJsonLd(city: CityConfig, n: NeighbourhoodDetail, path: string, description?: string | null): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": `${siteOrigin(city)}${path}#place`,
    name: n.name,
    url: siteOrigin(city) + path,
    geo: { "@type": "GeoCoordinates", latitude: Number(n.lat.toFixed(6)), longitude: Number(n.lng.toFixed(6)) },
    containedInPlace: n.districtName
      ? { "@type": "AdministrativeArea", name: n.districtName, containedInPlace: { "@type": "City", name: city.name } }
      : { "@type": "City", name: city.name },
    ...(description ? { description } : {}),
    ...voteStats(city, n.up, n.down, n.score),
  };
}

export function videoJsonLd(city: CityConfig, v: VideoDetail, path: string): Json {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description.slice(0, 500) || v.title,
    uploadDate: new Date(v.publishedAt).toISOString(),
    duration: `PT${Math.floor(v.durationS / 60)}M${v.durationS % 60}S`,
    thumbnailUrl: v.thumbnailUrl ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.youtubeId}`,
    url: siteOrigin(city) + path,
    contentLocation: { "@type": "City", name: city.name },
    mentions: v.tagged.listings.map((l) => ({ "@type": "Place", name: l.name, url: `${siteOrigin(city)}/p/${l.slug}` })),
  };
}
