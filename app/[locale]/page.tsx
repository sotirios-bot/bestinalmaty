import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { CategoryChips } from "@/components/listing/CategoryChips";
import { ListingCard } from "@/components/listing/ListingCard";
import { NeighbourhoodCard } from "@/components/listing/NeighbourhoodCard";
import { GuideCards } from "@/components/guide/RelatedGuides";
import { AboutCity } from "@/components/home/AboutCity";
import { TransitMap } from "@/components/home/TransitMap";
import { UsefulInfo } from "@/components/home/UsefulInfo";
import { GoogleMap } from "@/components/map/GoogleMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { SearchBox } from "@/components/forms/SearchBox";
import { btn, container } from "@/components/ui/styles";
import { VideoCardGrid } from "@/components/video/VideoCard";
import { getHref } from "@/lib/city/links";
import { getCity, getCityName, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { categoriesFor } from "@/lib/data/city";
import { mapListings, topPerCategory } from "@/lib/data/listings";
import { topNeighbourhoods } from "@/lib/data/neighbourhoods";
import { latestVideos } from "@/lib/data/videos";
import type { MessageKey } from "@/lib/i18n/messages";
import { pageAlternates } from "@/lib/seo/alternates";
import { website } from "@/lib/seo/jsonld";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: await pageAlternates("/") };
}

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
  const [city, locale, t, href, cityName] = await Promise.all([getCity(), getLocale(), getT(), getHref(), getCityName()]);
  const [cats, pins, top, neighbourhoods, videos] = await Promise.all([
    categoriesFor(city),
    mapListings(city.slug, locale),
    topPerCategory(city.slug, locale),
    topNeighbourhoods(city.slug, locale, 6),
    latestVideos(city.slug, { limit: 3 }),
  ]);

  const order = new Map(cats.map((c, i) => [c.key, i]));
  const best = [...top].sort((a, b) => (order.get(a.categoryKey) ?? 99) - (order.get(b.categoryKey) ?? 99));
  const [lng, lat] = city.map.center;

  return (
    <>
      <JsonLd data={website(city, t("meta.description"), LANGUAGE_TAG[locale])} />
      <section className="relative z-10 border-b-2 border-navy bg-yellow">
        <div className={`${container} grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1fr_1.15fr] lg:pb-20 lg:pt-16`}>
          <div>
            <p className="inline-block rounded-full border-2 border-navy bg-white px-4 py-1 text-sm font-bold uppercase tracking-widest">{t("home.eyebrow")}</p>
            <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl">{t("home.title")}</h1>
            <p className="mt-6 max-w-xl text-lg font-medium sm:text-xl">{t("home.lead")}</p>
            <div className="mt-8">
              <SearchBox
                categories={cats.map((c) => ({ key: c.key, label: t(`categories.${c.key}` as MessageKey), href: href(`/c/${c.key}`) }))}
                listingPrefix={href("/p/")}
                locale={locale}
                labels={{ label: t("nav.search"), placeholder: t("search.placeholder"), submit: t("nav.search"), noResults: t("search.noResults", { q: "{q}" }), categories: t("nav.categories"), places: t("search.places") }}
              />
            </div>
          </div>

          <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-2 border-navy bg-grey shadow-[var(--shadow-pop)]">
            <GoogleMap
              center={{ lat, lng }}
              zoom={city.map.zoom}
              pins={pins.map((p) => ({ name: p.name, href: href(`/p/${p.slug}`), lat: p.lat, lng: p.lng, verified: p.verified, categoryKey: p.categoryKey }))}
              title={t("home.mapTitle")}
              openLabel={t("common.open")}
            />
          </figure>
        </div>
      </section>

      <section className={`${container} py-14`} aria-labelledby="cats">
        <h2 id="cats" className="text-3xl sm:text-4xl">{t("home.browseCategories")}</h2>
        <div className="mt-6">
          <CategoryChips categories={cats} t={t} href={href} />
        </div>
      </section>

      <section className={`${container} pb-16`} aria-labelledby="plan">
        <h2 id="plan" className="text-3xl sm:text-4xl">{t("home.planTitle")}</h2>
        <p className="mt-2 text-lg text-navy-300">{t("home.planLead")}</p>
        <div className="mt-6">
          <GuideCards t={t} href={href} />
        </div>
      </section>

      <section className={`${container} pb-16`} aria-labelledby="best">
        <h2 id="best" className="text-3xl sm:text-4xl">{t("home.bestTitle")}</h2>
        <p className="mt-2 text-lg text-navy-300">{t("home.bestLead")}</p>
        <div className="mt-6">
          {best.length ? (
            <ul className="grid gap-4 lg:grid-cols-2">{best.map((l) => <ListingCard key={l.id} card={l} t={t} href={href} />)}</ul>
          ) : (
            <p className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-6 text-navy-300">{t("home.bestEmpty")}</p>
          )}
        </div>
      </section>

      <section className="border-y-2 border-navy bg-grey py-16">
        <div className={container}>
          <SectionHead title={t("home.neighbourhoodsTitle")} href={href("/n")} more={t("home.seeAll")} />
          {neighbourhoods.length ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {neighbourhoods.map((n) => <NeighbourhoodCard key={n.id} n={n} t={t} href={href} />)}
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

      {/* Live weather and rates: if a service is down, that gap is fetched again per request instead of being baked in. */}
      <Suspense fallback={<section className="min-h-[40rem] border-t-2 border-navy bg-yellow" aria-hidden="true" />}>
        <AboutCity t={t} cityName={cityName} lat={lat} lng={lng} timeZone={city.timezone} locale={locale} />
      </Suspense>
      <UsefulInfo t={t} cityName={cityName} locale={locale} />
      <TransitMap t={t} cityName={cityName} lat={lat} lng={lng} />
    </>
  );
}
