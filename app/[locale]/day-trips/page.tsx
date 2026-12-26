import type { Metadata } from "next";
import { BookingLinks } from "@/components/guide/BookingLinks";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { SpotCard } from "@/components/guide/SpotCard";
import { GuideMap, type MapItem } from "@/components/map/GuideMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { Emphasis, stripEmphasis } from "@/components/ui/Emphasis";
import { PageHero, QuickLinks } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { GUIDES_CHECKED, guidesText, PHOTOS, SPOTS } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getCityName, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";
import { mapLabels } from "@/lib/ui/guide";

const PATH = "/day-trips";
const TIP_EMOJI = ["🚐", "🚗", "⏰", "🎫", "📶"];

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).dayTrips;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

export default async function DayTripsPage() {
  const [city, locale, t, href, cityName] = await Promise.all([getCity(), getLocale(), getT(), getHref(), getCityName()]);
  const text = guidesText(locale);
  const page = text.dayTrips;
  const downtown = { lng: city.map.center[0], lat: city.map.center[1] };
  const trips = SPOTS.filter((s) => s.kind === "trip");
  const items: MapItem[] = [
    ...trips.flatMap((s, i) =>
      s.lat !== undefined && s.lng !== undefined
        ? [{ id: s.id, n: i + 1, name: text.spots[s.id].short ?? text.spots[s.id].name, group: "trips", lat: s.lat, lng: s.lng, summary: stripEmphasis(text.spots[s.id].summary), href: `#spot-${s.id}` }]
        : [],
    ),
    // The city itself, for scale.
    { id: "city", name: cityName, group: "trips", lat: city.map.center[1], lng: city.map.center[0] },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(
            city,
            { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED },
            trips.map((s) => ({ name: text.spots[s.id].name, anchor: `spot-${s.id}`, description: stripEmphasis(text.spots[s.id].summary), lat: s.lat, lng: s.lng })),
          ),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: page.title }]} emoji="🏔️" title={page.title} lead={page.lead} photo={PHOTOS.charyn} photoAlt={text.spots.charyn.name}>
        <QuickLinks label={t("guide.onThisPage")} items={trips.map((s, i) => ({ href: `#spot-${s.id}`, label: `${i + 1}. ${text.spots[s.id].short ?? text.spots[s.id].name}` }))} />
      </PageHero>

      <Section id="how" tone="cream" emoji="🧳" title={page.howTitle}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {page.howPoints.map((p, i) => (
            <li key={p} className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)]">
              <span aria-hidden="true" className="text-3xl">{TIP_EMOJI[i] ?? "✅"}</span>
              <p className="mt-2 font-semibold leading-snug"><Emphasis text={p} /></p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="map" tone="sand" title={t("guide.mapTitle")} lead={t("guide.mapLeadTrips")}>
        <GuideMap items={items} groups={[{ key: "trips", label: page.title, color: "coral" }]} title={page.title} labels={mapLabels(t)} center={{ lat: 43.5, lng: 78.0 }} zoom={8} alwaysLabels />
      </Section>

      <Section id="trips" tone="cream" emoji="🚙" title={page.title}>
        <div className="grid gap-6 lg:grid-cols-2">
          {trips.map((s, i) => (
            <SpotCard key={s.id} spot={s} text={text.spots[s.id]} n={i + 1} color="coral" photo={PHOTOS[s.id]} t={t} downtown={downtown}>
              <BookingLinks query={s.query} t={t} locale={locale} />
            </SpotCard>
          ))}
        </div>
        <p className="mt-6 text-sm text-navy-300">{t("guide.bookNote")}</p>
      </Section>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
