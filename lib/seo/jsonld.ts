import type { CityConfig } from "@/config/cities/schema";

type Json = Record<string, unknown>;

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

/** The company that owns and runs the site. */
function publisher(city: CityConfig): Json {
  const o = city.legalEntity;
  return { "@type": "Organization", name: o.name, url: o.url, email: o.email, address: o.address };
}

export function website(city: CityConfig, description: string, language: string = city.defaultLocale): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: city.brandName,
    url: siteOrigin(city),
    description,
    inLanguage: language,
    publisher: publisher(city),
  };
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
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: siteOrigin(city) + it.path })),
  };
}

/**
 * A guide page: an Article about the city, in its language, with the month
 * its facts were last checked (dateModified only, never shown on the page),
 * plus (for sights and day trips) a list of TouristAttraction items with
 * their official coordinates.
 */
export function guideJsonLd(
  city: CityConfig,
  page: { path: string; title: string; description: string; language: string; checked: string },
  attractions: { name: string; anchor: string; description: string; lat?: number; lng?: number }[] = [],
): Json[] {
  const url = siteOrigin(city) + page.path;
  const out: Json[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: page.title,
      description: page.description,
      inLanguage: page.language,
      url,
      dateModified: `${page.checked}-01`,
      about: { "@type": "City", name: city.name, containedInPlace: { "@type": "Country", name: "Kazakhstan" } },
      publisher: publisher(city),
    },
  ];
  if (attractions.length)
    out.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: page.title,
      numberOfItems: attractions.length,
      itemListElement: attractions.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "TouristAttraction",
          name: a.name,
          url: `${url}#${a.anchor}`,
          description: a.description,
          ...(a.lat !== undefined && a.lng !== undefined ? { geo: { "@type": "GeoCoordinates", latitude: a.lat, longitude: a.lng } } : {}),
        },
      })),
    });
  return out;
}
