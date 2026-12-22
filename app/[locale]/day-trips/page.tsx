import type { Metadata } from "next";
import { Check } from "lucide-react";
import { BookingLinks } from "@/components/guide/BookingLinks";
import { GuideHeader } from "@/components/guide/GuideHeader";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { Sources } from "@/components/guide/Sources";
import { SpotCard } from "@/components/guide/SpotCard";
import { LayeredMap, type MapLayer } from "@/components/map/LayeredMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { DOCS, GUIDES_CHECKED, guidesText, SPOTS } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getCityName, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/day-trips";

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
  const layers: MapLayer[] = [
    {
      key: "trips",
      label: text.thingsToDo.groups.trip,
      style: "sight",
      on: true,
      items: trips.flatMap((s) =>
        s.lat !== undefined && s.lng !== undefined
          ? [{ id: s.id, name: text.spots[s.id].short ?? text.spots[s.id].name, title: text.spots[s.id].name, lat: s.lat, lng: s.lng, comment: text.spots[s.id].summary, href: `#spot-${s.id}`, linkLabel: t("guide.open") }]
          : [],
      ),
    },
    // The city itself, for scale.
    { key: "city", label: cityName, style: "area", on: true, items: [{ id: "city", name: cityName, lat: city.map.center[1], lng: city.map.center[0] }] },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(
            city,
            { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED },
            trips.map((s) => ({ name: text.spots[s.id].name, anchor: `spot-${s.id}`, description: text.spots[s.id].summary, lat: s.lat, lng: s.lng })),
          ),
        ]}
      />
      <GuideHeader t={t} title={page.title} lead={page.lead} homeHref={href("/")} checked={GUIDES_CHECKED} locale={locale} />

      <div className={`${container} py-12`}>
        <nav aria-label={t("guide.onThisPage")} className="flex flex-wrap gap-2">
          {trips.map((s) => (
            <a key={s.id} href={`#spot-${s.id}`} className="rounded-full border-2 border-navy bg-white px-4 py-2 font-bold hover:bg-yellow">
              {text.spots[s.id].name}
            </a>
          ))}
        </nav>

        <div className="mt-8">
          <LayeredMap center={{ lat: 43.5, lng: 78.0 }} zoom={8} fit title={page.title} layers={layers} labels={{ layers: t("guide.layers"), preview: t("guide.mapPreviewNote") }} />
        </div>

        <section className="mt-10 rounded-[var(--radius-card)] border-2 border-navy bg-grey p-6" aria-labelledby="how-to-go">
          <h2 id="how-to-go" className="text-2xl">{page.howTitle}</h2>
          <ul className="mt-4 space-y-2">
            {page.howPoints.map((p) => (
              <li key={p} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-navy-300">{t("guide.bookNote")}</p>
          <Sources sources={[DOCS.parkFees, DOCS.parkRules]} t={t} className="mt-2" />
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {trips.map((s) => (
            <SpotCard key={s.id} spot={s} text={text.spots[s.id]} t={t} href={href} downtown={downtown}>
              <BookingLinks query={s.query} t={t} locale={locale} />
            </SpotCard>
          ))}
        </div>
      </div>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
