import type { Metadata } from "next";
import { ExternalLink, ThumbsUp, TriangleAlert } from "lucide-react";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { GuideMap, type MapItem } from "@/components/map/GuideMap";
import { PinBadge } from "@/components/map/pins";
import { JsonLd } from "@/components/seo/JsonLd";
import { DirectionsButtons } from "@/components/ui/DirectionsButtons";
import { PageHero, QuickLinks } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Section } from "@/components/ui/Section";
import { GUIDES_CHECKED, guidesText, neighbourhoodList, OTHER_AREAS, PHOTOS, STAY_AREAS } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG, withColon } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";
import { mapLabels } from "@/lib/ui/guide";

const PATH = "/where-to-stay";
/** Hotels around a point in Google Maps, searched in the page language. */
const HOTELS_WORD = { en: "hotels", ru: "гостиницы", zh: "酒店", kk: "қонақүйлер" } as const;
const hotelsNear = (lat: number, lng: number, locale: keyof typeof HOTELS_WORD) => `https://www.google.com/maps/search/${encodeURIComponent(HOTELS_WORD[locale])}/@${lat},${lng},15z`;

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).whereToStay;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

/** Where to stay, with the city's neighbourhoods: one map, the best areas in detail, the others in short. */
export default async function WhereToStayPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const text = guidesText(locale);
  const page = text.whereToStay;
  const areas = neighbourhoodList(city.slug, locale);
  const stay = STAY_AREAS.flatMap((slug) => {
    const a = areas.find((n) => n.slug === slug);
    const copy = page.areas[slug];
    return a && copy ? [{ ...a, ...copy }] : [];
  });
  const others = OTHER_AREAS.flatMap((slug) => areas.filter((n) => n.slug === slug));
  const items: MapItem[] = [
    ...stay.map((a, i) => ({ id: a.slug, n: i + 1, name: a.name, group: "stay", lat: a.lat, lng: a.lng, summary: a.comment, href: `#area-${a.slug}` })),
    ...others.map((a) => ({ id: a.slug, name: a.name, group: "more", lat: a.lat, lng: a.lng, summary: a.note, href: `#area-${a.slug}` })),
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(city, { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED }),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: page.title }]} emoji="🛏️" title={page.title} lead={page.lead} photo={PHOTOS["golden-square"]} photoAlt={stay[0]?.name}>
        <QuickLinks label={t("guide.onThisPage")} items={stay.map((a, i) => ({ href: `#area-${a.slug}`, label: `${i + 1}. ${a.name}` }))} />
      </PageHero>

      <Section id="map" tone="cream" title={page.mapTitle} lead={t("guide.mapLeadAreas")}>
        <GuideMap
          items={items}
          groups={[
            { key: "stay", label: page.areasTitle, color: "yellow" },
            { key: "more", label: t("guide.moreAreas"), color: "navy" },
          ]}
          title={page.mapTitle}
          labels={mapLabels(t)}
          transit
          center={{ lat: 43.225, lng: 76.975 }}
          zoom={12}
        />
      </Section>

      <Section id="areas" tone="sand" emoji="🏘️" title={page.areasTitle}>
        <div className="grid gap-6 lg:grid-cols-2">
          {stay.map((a, i) => (
            <article key={a.slug} id={`area-${a.slug}`} className="flex scroll-mt-24 flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
              <div className="relative">
                <Photo photo={PHOTOS[a.slug]} alt={a.name} emoji="🏘️" sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[16/9] w-full" />
                <PinBadge n={i + 1} color="yellow" className="absolute left-4 top-4" />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-2xl">{a.name}</h3>
                {a.tagline && <p className="mt-1 font-bold text-coral-700">{a.tagline}</p>}
                <p className="mt-3 text-lg">{a.comment}</p>
                <p className="mt-3 rounded-2xl bg-cream px-4 py-3">
                  <span className="font-extrabold">{withColon(t("guide.bestFor"), locale)}</span>
                  {a.bestFor}
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-coral-700">{t("guide.pros")}</p>
                    <ul className="mt-2 space-y-1.5">
                      {a.pros.map((p) => (
                        <li key={p} className="flex gap-2"><ThumbsUp className="mt-0.5 h-4 w-4 shrink-0 text-coral-700" aria-hidden="true" /><span>{p}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-navy-300">{t("guide.cons")}</p>
                    <ul className="mt-2 space-y-1.5">
                      {a.cons.map((p) => (
                        <li key={p} className="flex gap-2"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-navy-300" aria-hidden="true" /><span>{p}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
                  <a href={hotelsNear(a.lat, a.lng, locale)} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-bold text-white transition hover:bg-navy-700">
                    <span aria-hidden="true">🏨</span> {t("guide.hotelsHere")} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <DirectionsButtons to={{ lat: a.lat, lng: a.lng }} name={a.name} t={t} size="sm" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="more" tone="cream" emoji="📍" title={t("guide.moreAreas")} lead={t("guide.moreAreasLead")}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((a) => (
            <li key={a.slug} id={`area-${a.slug}`} className="scroll-mt-24 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
              <h3 className="text-xl">{a.name}</h3>
              <p className="mt-2">{a.note}</p>
              <p className="mt-3 text-sm">
                <span className="font-extrabold">{withColon(t("guide.bestFor"), locale)}</span>
                {a.bestFor}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
