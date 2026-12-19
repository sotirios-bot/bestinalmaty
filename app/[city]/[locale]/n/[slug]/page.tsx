import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { ScoreBadge } from "@/components/listing/ScoreBadge";
import { CityMap } from "@/components/map/CityMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CategoryIcon } from "@/components/ui/category-icons";
import { card, container } from "@/components/ui/styles";
import { VideoCardGrid } from "@/components/video/VideoCard";
import { VoteButtons } from "@/components/vote/VoteButtons";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { listingsInNeighbourhood } from "@/lib/data/listings";
import { categoryCountsIn, neighbourhoodBySlug, neighbourhoodSlugs } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, neighbourhoodJsonLd } from "@/lib/seo/jsonld";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels, voteLabels } from "@/lib/ui/labels";
import { orPlaceholder } from "@/lib/ui/static-params";

export async function generateStaticParams({ params }: { params: { city: string } }) {
  return orPlaceholder((await neighbourhoodSlugs(params.city)).map((n) => ({ slug: n.slug })), "slug");
}

async function load(params: Promise<{ slug: string }>) {
  const [{ slug }, city, locale] = await Promise.all([params, getCity(), getLocale()]);
  return { city, locale, n: await neighbourhoodBySlug(city.slug, locale, slug) };
}

export async function generateMetadata({ params }: PageProps<"/[city]/[locale]/n/[slug]">): Promise<Metadata> {
  const [{ n }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!n) return {};
  return { title: n.name, description: n.intro?.slice(0, 160) || t("neighbourhood.metaDescription", { name: n.name }), alternates: { canonical: href(`/n/${n.slug}`) } };
}

export default async function NeighbourhoodPage({ params }: PageProps<"/[city]/[locale]/n/[slug]">) {
  const [{ city, locale, n }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!n) notFound();
  const [listings, counts, videos] = await Promise.all([
    listingsInNeighbourhood(city.slug, locale, n.slug),
    categoryCountsIn(city.slug, n.id),
    latestVideos(city.slug, { neighbourhoodSlug: n.slug, limit: 6 }),
  ]);
  const vl = voteLabels(t);
  const path = href(`/n/${n.slug}`);
  const byCategory = city.categories.filter((k) => counts[k]).map((k) => ({ key: k, count: counts[k], items: listings.filter((l) => l.categoryKey === k).slice(0, 5) }));
  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: t("nav.neighbourhoods"), path: href("/n") },
    { name: n.name, path },
  ];

  return (
    <>
      <JsonLd data={neighbourhoodJsonLd(city, n, path, n.intro)} />
      <JsonLd data={breadcrumbs(city, crumbs)} />
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} grid gap-8 py-10 lg:grid-cols-[1fr_28rem] lg:py-14`}>
          <div>
            <Breadcrumbs items={[{ name: crumbs[0].name, href: crumbs[0].path }, { name: crumbs[1].name, href: crumbs[1].path }, { name: n.name }]} />
            <h1 className="mt-4 text-5xl sm:text-6xl">{n.name}</h1>
            {n.districtName && <p className="mt-2 text-lg font-semibold">{t("neighbourhood.inDistrict", { district: t("common.district", { name: n.districtName }) })}</p>}
            {n.intro && <p className="mt-5 max-w-2xl whitespace-pre-line text-lg">{n.intro}</p>}
            <div className={`${card} mt-8 inline-flex items-center gap-4 p-4`}>
              <ScoreBadge score={n.score} newLabel={t("common.new")} scoreLabel={t("common.score")} size="lg" />
              <div>
                <p className="font-bold">{t("neighbourhood.voteTitle", { name: n.name })}</p>
                <div className="mt-2">
                  <VoteButtons targetType="neighbourhood" targetId={n.id} up={n.up} down={n.down} labels={vl} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-80 overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-white lg:h-auto lg:min-h-96">
            <CityMap
              config={mapConfig(city)}
              mode="hero"
              labels={mapLabels(t)}
              pins={listings.map((l) => ({ slug: l.slug, name: l.name, categoryKey: l.categoryKey, verified: l.verified, hasVideo: l.hasVideo, score: l.score, lng: l.lng, lat: l.lat }))}
              neighbourhoodsUrl="/api/map/neighbourhoods"
              focus={{ bbox: n.bbox, neighbourhoodSlug: n.slug }}
              listingPrefix={href("/p/")}
              neighbourhoodPrefix={href("/n/")}
            />
          </div>
        </div>
      </section>

      <div className={`${container} space-y-14 py-10`}>
        {byCategory.length > 0 && (
          <nav aria-labelledby="whats-here">
            <h2 id="whats-here" className="text-3xl">{t("neighbourhood.categoriesTitle")}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {byCategory.map((c) => {
                return (
                  <li key={c.key}>
                    <Link href={href(`/c/${c.key}/${n.slug}`)} className="inline-flex items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-2 font-bold hover:bg-yellow">
                      <CategoryIcon categoryKey={c.key} className="h-4 w-4" />
                      {t(`categories.${c.key}` as MessageKey)} <span className="text-navy-300">{c.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {byCategory.map((c) => (
          <section key={c.key} aria-labelledby={`cat-${c.key}`}>
            <div className="flex items-end justify-between gap-4">
              <h2 id={`cat-${c.key}`} className="text-2xl">{t("neighbourhood.best", { category: t(`categories.${c.key}` as MessageKey).toLowerCase(), name: n.name })}</h2>
              {c.count > c.items.length && <Link href={href(`/c/${c.key}/${n.slug}`)} className="shrink-0 font-bold underline">{t("home.seeAll")}</Link>}
            </div>
            <div className="mt-4">
              <ListingList>
                {c.items.map((l, i) => (
                  <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} />
                ))}
              </ListingList>
            </div>
          </section>
        ))}
        {listings.length === 0 && <p className="text-lg">{t("common.noListings")}</p>}

        {videos.length > 0 && (
          <section aria-labelledby="nb-videos">
            <h2 id="nb-videos" className="text-3xl">{t("neighbourhood.videosTitle", { name: n.name })}</h2>
            <div className="mt-5">
              <VideoCardGrid videos={videos} href={href} t={t} locale={locale} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
