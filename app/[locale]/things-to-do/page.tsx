import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GuideHeader } from "@/components/guide/GuideHeader";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { SpotCard } from "@/components/guide/SpotCard";
import { LayeredMap, type MapLayer } from "@/components/map/LayeredMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { GUIDES_CHECKED, guidesText, SPOTS } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/things-to-do";

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).thingsToDo;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

export default async function ThingsToDoPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const text = guidesText(locale);
  const page = text.thingsToDo;
  const downtown = { lng: city.map.center[0], lat: city.map.center[1] };
  const groups = (["city", "mountains", "trip"] as const).map((kind) => ({ kind, title: page.groups[kind], spots: SPOTS.filter((s) => s.kind === kind) }));
  const nearby = SPOTS.filter((s) => s.kind !== "trip");
  const layers: MapLayer[] = [
    ...(["city", "mountains"] as const).map((kind) => ({
      key: kind,
      label: page.groups[kind],
      style: "sight" as const,
      on: true,
      items: nearby.flatMap((s) =>
        s.kind === kind && s.lat !== undefined && s.lng !== undefined
          ? [{ id: s.id, name: text.spots[s.id].short ?? text.spots[s.id].name, title: text.spots[s.id].name, lat: s.lat, lng: s.lng, comment: text.spots[s.id].summary, href: `#spot-${s.id}`, linkLabel: t("guide.open") }]
          : [],
      ),
    })),
    { key: "transit", label: t("guide.layerTransit"), style: "transit", items: [] },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(
            city,
            { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED },
            nearby.map((s) => ({ name: text.spots[s.id].name, anchor: `spot-${s.id}`, description: text.spots[s.id].summary, lat: s.lat, lng: s.lng })),
          ),
        ]}
      />
      <GuideHeader t={t} title={page.title} lead={page.lead} homeHref={href("/")} checked={GUIDES_CHECKED} locale={locale} />

      <div className={`${container} py-12`}>
        <nav aria-label={t("guide.onThisPage")} className="flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.kind} href={`#${g.kind}`} className="rounded-full border-2 border-navy bg-white px-4 py-2 font-bold hover:bg-yellow">
              {g.title}
            </a>
          ))}
        </nav>

        <div className="mt-8">
          <LayeredMap center={{ lat: 43.2, lng: 76.98 }} zoom={11} fit title={page.title} layers={layers} labels={{ layers: t("guide.layers"), preview: t("guide.mapPreviewNote") }} />
        </div>

        {groups.map((g) => (
          <section key={g.kind} id={g.kind} className="mt-14 scroll-mt-24" aria-labelledby={`${g.kind}-title`}>
            <h2 id={`${g.kind}-title`} className="text-3xl sm:text-4xl">{g.title}</h2>
            {g.kind === "trip" ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.spots.map((s) => (
                  <li key={s.id}>
                    <Link href={`${href("/day-trips")}#spot-${s.id}`} className="group flex h-full flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5 hover:bg-yellow">
                      <span className="text-xl font-extrabold">{text.spots[s.id].name}</span>
                      <span className="mt-2 text-navy-300 group-hover:text-navy">{text.spots[s.id].summary}</span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 font-bold underline">
                        {t("guide.dayTrip")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {g.spots.map((s) => (
                  <SpotCard key={s.id} spot={s} text={text.spots[s.id]} t={t} href={href} downtown={downtown} />
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
