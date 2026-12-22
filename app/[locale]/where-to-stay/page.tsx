import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert } from "lucide-react";
import { GuideHeader } from "@/components/guide/GuideHeader";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { LayeredMap, type MapLayer } from "@/components/map/LayeredMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { GUIDES_CHECKED, guidesText, neighbourhoodList, SPOTS, STAY_AREAS } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { mapListings } from "@/lib/data/listings";
import { LANGUAGE_TAG, withColon } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/where-to-stay";

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).whereToStay;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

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
  const places = (await mapListings(city.slug, locale)).filter((p) => p.categoryKey === "hotels" || p.categoryKey === "hostels");

  const layers: MapLayer[] = [
    {
      key: "areas",
      label: t("guide.layerAreas"),
      style: "area",
      on: true,
      items: stay.map((a) => ({ id: a.slug, name: a.name, lat: a.lat, lng: a.lng, comment: a.comment, href: `#area-${a.slug}`, linkLabel: t("guide.pros") })),
    },
    {
      key: "sights",
      label: t("guide.layerSights"),
      style: "sight",
      on: true,
      items: SPOTS.filter((s) => s.kind !== "trip" && s.lat !== undefined && s.lng !== undefined).map((s) => ({
        id: s.id,
        name: text.spots[s.id].short ?? text.spots[s.id].name,
        title: text.spots[s.id].name,
        lat: s.lat!,
        lng: s.lng!,
        comment: text.spots[s.id].summary,
        href: `${href("/things-to-do")}#spot-${s.id}`,
        linkLabel: t("nav.thingsToDo"),
      })),
    },
    {
      key: "hotels",
      label: t("guide.layerHotels"),
      style: "place",
      items: places.map((p) => ({ id: p.slug, name: p.name, lat: p.lat, lng: p.lng, comment: t(`categories.${p.categoryKey as "hotels"}`), href: href(`/p/${p.slug}`), linkLabel: t("common.open") })),
    },
    { key: "transit", label: t("guide.layerTransit"), style: "transit", items: [] },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(city, { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED }),
        ]}
      />
      <GuideHeader t={t} title={page.title} lead={page.lead} homeHref={href("/")} checked={GUIDES_CHECKED} locale={locale} />

      <div className={`${container} py-12`}>
        <section aria-labelledby="stay-map">
          <h2 id="stay-map" className="text-3xl sm:text-4xl">{page.mapTitle}</h2>
          <div className="mt-6">
            <LayeredMap center={{ lat: 43.225, lng: 76.975 }} zoom={12} fit title={page.mapTitle} layers={layers} labels={{ layers: t("guide.layers"), preview: t("guide.mapPreviewNote") }} />
          </div>
        </section>

        <section className="mt-14" aria-labelledby="stay-areas">
          <h2 id="stay-areas" className="text-3xl sm:text-4xl">{page.areasTitle}</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {stay.map((a) => (
              <article key={a.slug} id={`area-${a.slug}`} className="flex scroll-mt-24 flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5 sm:p-6">
                <h3 className="text-2xl">{a.name}</h3>
                {a.tagline && <p className="mt-1 font-bold text-navy-300">{a.tagline}</p>}
                <p className="mt-3 text-lg">{a.comment}</p>
                <p className="mt-3"><span className="font-bold">{withColon(t("guide.bestFor"), locale)}</span>{a.bestFor}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-navy-300">{t("guide.pros")}</p>
                    <ul className="mt-2 space-y-1.5">
                      {a.pros.map((p) => (
                        <li key={p} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" /><span>{p}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-navy-300">{t("guide.cons")}</p>
                    <ul className="mt-2 space-y-1.5">
                      {a.cons.map((p) => (
                        <li key={p} className="flex gap-2"><CircleAlert className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" /><span>{p}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Link href={href(`/n/${a.slug}`)} className="mt-auto inline-flex items-center gap-1 pt-5 font-bold underline">
                  {t("guide.seeArea", { area: a.name })} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
