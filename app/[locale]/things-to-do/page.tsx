import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { SpotCard } from "@/components/guide/SpotCard";
import { GuideMap, type MapItem } from "@/components/map/GuideMap";
import type { PinColor } from "@/components/map/pins";
import { JsonLd } from "@/components/seo/JsonLd";
import { stripEmphasis } from "@/components/ui/Emphasis";
import { PageHero, QuickLinks } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Section } from "@/components/ui/Section";
import { GUIDES_CHECKED, guidesText, PHOTOS, SPOTS } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";
import { mapLabels } from "@/lib/ui/guide";

const PATH = "/things-to-do";
const GROUPS = [
  { kind: "city", emoji: "🏙️", color: "coral" },
  { kind: "mountains", emoji: "🏔️", color: "navy" },
] as const satisfies readonly { kind: string; emoji: string; color: PinColor }[];
// The bands alternate: the map is cream, then sand, cream... The day trips take the next colour.
const tripTone = GROUPS.length % 2 ? "cream" : "sand";

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).thingsToDo;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

export default async function ThingsToDoPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const text = guidesText(locale);
  const page = text.thingsToDo;
  const downtown = { lng: city.map.center[0], lat: city.map.center[1] };
  const nearby = GROUPS.flatMap((g) => SPOTS.filter((s) => s.kind === g.kind));
  // One number per pin, in page order, so a card and its pin share it.
  const numbers = new Map(nearby.filter((s) => s.lat !== undefined).map((s, i) => [s.id, i + 1]));
  const items: MapItem[] = nearby.flatMap((s) =>
    s.lat !== undefined && s.lng !== undefined
      ? [{ id: s.id, n: numbers.get(s.id), name: text.spots[s.id].short ?? text.spots[s.id].name, group: s.kind, lat: s.lat, lng: s.lng, summary: stripEmphasis(text.spots[s.id].summary), href: `#spot-${s.id}` }]
      : [],
  );
  const trips = SPOTS.filter((s) => s.kind === "trip");

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(
            city,
            { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED },
            nearby.map((s) => ({ name: text.spots[s.id].name, anchor: `spot-${s.id}`, description: stripEmphasis(text.spots[s.id].summary), lat: s.lat, lng: s.lng })),
          ),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: page.title }]} emoji="🎡" title={page.title} lead={page.lead} photo={PHOTOS["kok-tobe"]} photoAlt={text.spots["kok-tobe"].name}>
        <QuickLinks
          label={t("guide.onThisPage")}
          items={[{ href: "#map", label: t("guide.map"), emoji: "🗺️" }, ...GROUPS.map((g) => ({ href: `#${g.kind}`, label: page.groups[g.kind], emoji: g.emoji })), { href: "#trip", label: page.groups.trip, emoji: "🚙" }]}
        />
      </PageHero>

      <Section id="map" tone="cream" title={t("guide.mapTitle")} lead={t("guide.mapLead")}>
        <GuideMap
          items={items}
          groups={GROUPS.map((g) => ({ key: g.kind, label: page.groups[g.kind], color: g.color }))}
          title={page.title}
          labels={mapLabels(t)}
          transit
          center={{ lat: 43.2, lng: 76.98 }}
          zoom={11}
        />
      </Section>

      {GROUPS.map((g, gi) => (
        <Section key={g.kind} id={g.kind} tone={gi % 2 ? "cream" : "sand"} emoji={g.emoji} title={page.groups[g.kind]}>
          <div className="grid gap-6 lg:grid-cols-2">
            {SPOTS.filter((s) => s.kind === g.kind).map((s) => (
              <SpotCard key={s.id} spot={s} text={text.spots[s.id]} n={numbers.get(s.id)} color={g.color} photo={PHOTOS[s.id]} t={t} downtown={downtown} />
            ))}
          </div>
        </Section>
      ))}

      <Section id="trip" tone={tripTone} emoji="🚙" title={page.groups.trip} more={{ href: href("/day-trips"), label: t("nav.dayTrips") }}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trips.map((s) => (
            <li key={s.id}>
              <Link href={`${href("/day-trips")}#spot-${s.id}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                <Photo photo={PHOTOS[s.id]} alt={text.spots[s.id].name} emoji="🚙" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full" credit="text" />
                <span className="flex flex-1 flex-col p-4">
                  <span className="text-lg font-extrabold leading-snug">{text.spots[s.id].name}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-coral-700">
                    {t("guide.dayTrip")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <RelatedGuides t={t} href={href} current={PATH} tone={tripTone === "cream" ? "sand" : "cream"} />
    </>
  );
}
