import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { CityMap } from "@/components/map/CityMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CategoryIcon } from "@/components/ui/category-icons";
import { container } from "@/components/ui/styles";
import { VideoEmbed } from "@/components/video/VideoEmbed";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { videoBySlug, videoSlugs } from "@/lib/data/videos";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, videoJsonLd } from "@/lib/seo/jsonld";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels } from "@/lib/ui/labels";
import { orPlaceholder } from "@/lib/ui/static-params";

export async function generateStaticParams({ params }: { params: { city: string } }) {
  return orPlaceholder((await videoSlugs(params.city)).map((v) => ({ slug: v.slug })), "slug");
}

async function load(params: Promise<{ slug: string }>) {
  const [{ slug }, city, locale] = await Promise.all([params, getCity(), getLocale()]);
  return { city, locale, v: await videoBySlug(city.slug, locale, slug) };
}

export async function generateMetadata({ params }: PageProps<"/[city]/[locale]/videos/[slug]">): Promise<Metadata> {
  const [{ v }, href] = await Promise.all([load(params), getHref()]);
  if (!v) return {};
  return {
    title: v.title,
    description: v.description.slice(0, 160) || v.title,
    alternates: { canonical: href(`/videos/${v.slug}`) },
    openGraph: { type: "video.other", images: [v.thumbnailUrl ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`] },
  };
}

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default async function VideoPage({ params }: PageProps<"/[city]/[locale]/videos/[slug]">) {
  const [{ city, locale, v }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!v) notFound();
  const path = href(`/videos/${v.slug}`);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(v.publishedAt));
  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: t("videos.title"), path: href("/videos") },
    { name: v.title, path },
  ];
  return (
    <>
      <JsonLd data={videoJsonLd(city, v, path)} />
      <JsonLd data={breadcrumbs(city, crumbs)} />
      <div className={`${container} py-8`}>
        <Breadcrumbs items={[{ name: crumbs[0].name, href: crumbs[0].path }, { name: crumbs[1].name, href: crumbs[1].path }, { name: v.title }]} />
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <VideoEmbed youtubeId={v.youtubeId} title={v.title} playLabel={t("videos.playConsent")} note={t("videos.playNote")} />
            <h1 className="mt-6 text-3xl sm:text-4xl">{v.title}</h1>
            <p className="mt-2 text-navy-300">
              {t("videos.published", { date })} · {t("videos.duration", { min: Math.round(v.durationS / 60) })} ·{" "}
              <a href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noopener" className="font-semibold underline">{t("videos.watchOnYoutube")}</a>
            </p>
            {v.description && <p className="prose-bia mt-6 whitespace-pre-line">{v.description}</p>}
          </div>
          <aside className="space-y-8">
            {v.tagged.listings.length > 0 && (
              <section>
                <h2 className="text-xl">{t("videos.placesIn")}</h2>
                <ul className="mt-3 space-y-2">
                  {v.tagged.listings.map((l) => {
                    return (
                      <li key={l.slug}>
                        <Link href={href(`/p/${l.slug}`)} className="flex items-start gap-3 rounded-xl border-2 border-navy p-3 hover:bg-yellow">
                          <CategoryIcon categoryKey={l.categoryKey} className="mt-0.5 h-5 w-5 shrink-0" />
                          <span>
                            <span className="block font-bold">{l.name}</span>
                            <span className="text-sm text-navy-300">
                              {t(`categories.${l.categoryKey}` as MessageKey)}
                              {l.neighbourhoodName && ` · ${l.neighbourhoodName}`}
                              {l.startS != null && ` · ${fmtTime(l.startS)}`}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-4 h-60 overflow-hidden rounded-[var(--radius-card)] border-2 border-navy">
                  <CityMap
                    config={mapConfig(city)}
                    mode="hero"
                    labels={mapLabels(t)}
                    pins={v.tagged.listings.map((l) => ({ slug: l.slug, name: l.name, categoryKey: l.categoryKey, verified: false, hasVideo: true, score: null, lng: l.lng, lat: l.lat }))}
                    listingPrefix={href("/p/")}
                    neighbourhoodPrefix={href("/n/")}
                  />
                </div>
              </section>
            )}
            {v.tagged.neighbourhoods.length > 0 && (
              <section>
                <h2 className="text-xl">{t("videos.neighbourhoodsIn")}</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {v.tagged.neighbourhoods.map((n) => (
                    <li key={n.slug}>
                      <Link href={href(`/n/${n.slug}`)} className="inline-flex items-center gap-1 rounded-full border-2 border-navy px-3 py-1 font-semibold hover:bg-yellow">
                        <MapPin className="h-4 w-4" aria-hidden="true" /> {n.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
