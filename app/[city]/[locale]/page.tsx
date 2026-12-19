import Link from "next/link";
import { ArrowRight, List } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { CategoryChips } from "@/components/listing/CategoryChips";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { NeighbourhoodCard } from "@/components/listing/NeighbourhoodCard";
import { HeroMap } from "@/components/map/HeroMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { SearchBox } from "@/components/forms/SearchBox";
import { btn, container } from "@/components/ui/styles";
import { VideoCardGrid } from "@/components/video/VideoCard";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { mapListings, topListings, trendingListings } from "@/lib/data/listings";
import { topNeighbourhoods } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";
import type { MessageKey } from "@/lib/i18n/messages";
import { website } from "@/lib/seo/jsonld";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels, voteLabels } from "@/lib/ui/labels";

/** Decorative pins on the poster: positions are purely visual, not places. */
const DECOR_PINS = [
  { left: "18%", top: "58%", delay: "200ms", size: "h-12 w-10" },
  { left: "46%", top: "44%", delay: "450ms", size: "h-16 w-12" },
  { left: "70%", top: "62%", delay: "700ms", size: "h-10 w-8" },
  { left: "32%", top: "72%", delay: "950ms", size: "h-9 w-7" },
];

function SectionHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {href && more && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 font-bold underline">
          {more} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const [cats, pins, trending, top, neighbourhoods, videos] = await Promise.all([
    categoriesFor(city),
    mapListings(city.slug, locale),
    trendingListings(city.slug, locale, { limit: 6, minVotes: 5 }),
    topListings(city.slug, locale, { limit: 6 }),
    topNeighbourhoods(city.slug, locale, 6),
    latestVideos(city.slug, { limit: 3 }),
  ]);
  const vl = voteLabels(t);

  return (
    <>
      <JsonLd data={website(city, t("meta.description"))} />
      <section className="relative overflow-hidden border-b-2 border-navy bg-yellow">
        <div className={`${container} grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1fr_1.15fr] lg:pb-20 lg:pt-16`}>
          <div>
            <p className="inline-block rounded-full border-2 border-navy bg-white px-4 py-1 text-sm font-bold uppercase tracking-widest">{t("home.eyebrow")}</p>
            <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl">{t("home.title")}</h1>
            <p className="mt-6 max-w-xl text-lg font-medium sm:text-xl">{t("home.lead")}</p>
            <div className="mt-8">
              <SearchBox
                categories={cats.map((c) => ({ key: c.key, label: t(`categories.${c.key}` as MessageKey), href: href(`/c/${c.key}`) }))}
                listingPrefix={href("/p/")}
                labels={{ label: t("nav.search"), placeholder: t("search.placeholder"), submit: t("nav.search"), noResults: t("search.noResults", { q: "{q}" }), categories: t("nav.categories"), places: t("search.places") }}
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={href("/leaderboards")} className={btn.primary}>
                <List className="h-4 w-4" aria-hidden="true" /> {t("nav.leaderboards")}
              </Link>
            </div>
          </div>

          <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-2 border-navy bg-navy shadow-[var(--shadow-pop)]">
            <HeroMap config={mapConfig(city)} pins={pins} labels={mapLabels(t)} listingPrefix={href("/p/")} neighbourhoodPrefix={href("/n/")}>
              {/* Poster: server-rendered, so it is the LCP element while the WebGL map loads. */}
              <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
                <path d="M0 170 L60 90 L95 130 L150 50 L205 120 L245 80 L300 140 L345 95 L400 150 V300 H0Z" fill="var(--color-navy-700)" />
                <path d="M150 50 L170 78 L158 74 L150 86 L141 72 L132 76Z M245 80 L258 98 L248 96 L240 104 L236 92Z" fill="var(--color-white)" opacity="0.9" />
                <path d="M0 210 Q100 180 200 205 T400 195 V300 H0Z" fill="var(--color-yellow)" opacity="0.18" />
                <g stroke="var(--color-yellow)" strokeOpacity="0.35" strokeWidth="1.5" fill="none">
                  <path d="M20 250 H380 M60 225 V295 M140 215 V295 M220 210 V295 M300 215 V295 M40 275 H360" />
                </g>
              </svg>
              {DECOR_PINS.map((p, i) => (
                <span key={i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: p.left, top: p.top }} aria-hidden="true">
                  <BrandMark className={`${p.size} animate-pin-drop`} style={{ animationDelay: p.delay }} pinFill="var(--color-yellow)" />
                </span>
              ))}
            </HeroMap>
            <figcaption className="sr-only">{t("home.mapComingSoon")}</figcaption>
          </figure>
        </div>
      </section>

      <section className={`${container} py-14`} aria-labelledby="cats">
        <h2 id="cats" className="text-3xl sm:text-4xl">{t("home.browseCategories")}</h2>
        <div className="mt-6">
          <CategoryChips categories={cats} t={t} href={href} />
        </div>
      </section>

      <section className={`${container} grid gap-12 pb-16 lg:grid-cols-2`}>
        <div>
          <SectionHead title={t("home.trendingTitle")} href={href("/leaderboards")} more={t("home.seeAll")} />
          <div className="mt-6">
            {trending.length ? (
              <ListingList>{trending.map((l, i) => <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} scoreField="monthScore" />)}</ListingList>
            ) : (
              <p className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-6 text-navy-300">{t("home.trendingEmpty")}</p>
            )}
          </div>
        </div>
        <div>
          <SectionHead title={t("home.topTitle")} href={href("/leaderboards")} more={t("home.seeAll")} />
          <div className="mt-6">
            {top.length ? (
              <ListingList>{top.map((l, i) => <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} />)}</ListingList>
            ) : (
              <p className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-6 text-navy-300">{t("leaderboards.empty")}</p>
            )}
          </div>
        </div>
      </section>

      <section className="border-y-2 border-navy bg-grey py-16">
        <div className={container}>
          <SectionHead title={t("home.neighbourhoodsTitle")} href={href("/n")} more={t("home.seeAll")} />
          {neighbourhoods.length ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {neighbourhoods.map((n, i) => <NeighbourhoodCard key={n.id} n={n} rank={i + 1} t={t} href={href} voteLabels={vl} />)}
            </ul>
          ) : (
            <p className="mt-6 text-navy-300">{t("home.neighbourhoodsEmpty")}</p>
          )}
        </div>
      </section>

      <section className="bg-navy py-16 text-white on-navy">
        <div className={`${container} flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between`}>
          <div>
            <h2 className="text-3xl text-yellow sm:text-4xl">{t("home.businessTitle")}</h2>
            <p className="mt-3 max-w-2xl text-lg">{t("home.businessBody")}</p>
          </div>
          <Link href={href("/for-business")} className={btn.yellow}>{t("home.businessCta")}</Link>
        </div>
      </section>

      <section className={`${container} py-16`} aria-labelledby="home-videos">
        <div className="flex items-end justify-between gap-4">
          <h2 id="home-videos" className="text-3xl sm:text-4xl">{t("home.videosTitle")}</h2>
          {videos.length > 0 && (
            <Link href={href("/videos")} className="inline-flex shrink-0 items-center gap-1 font-bold underline">
              {t("home.seeAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        <div className="mt-6">
          {videos.length > 0 ? (
            <VideoCardGrid videos={videos} href={href} t={t} locale={locale} />
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border-2 border-dashed border-navy p-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg">{t("home.videosEmpty")}</p>
              {city.social.youtube && (
                <a href={city.social.youtube} target="_blank" rel="noopener" className={btn.primary}>
                  <SocialIcon network="youtube" className="h-5 w-5" /> {t("home.videosYoutube")}
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
