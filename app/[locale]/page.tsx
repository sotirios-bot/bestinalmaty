import type { Metadata } from "next";
import { Suspense } from "react";
import { GuideCards } from "@/components/guide/RelatedGuides";
import { AboutCity } from "@/components/home/AboutCity";
import { BusinessBand } from "@/components/home/BusinessBand";
import { ChannelSection } from "@/components/home/ChannelSection";
import { Hero } from "@/components/home/Hero";
import { HistoryTimeline } from "@/components/home/HistoryTimeline";
import { MetroBuses } from "@/components/home/MetroBuses";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import { getHref } from "@/lib/city/links";
import { getCity, getCityName, getLocale, getT } from "@/lib/city/server";
import { latestVideos } from "@/lib/data/videos";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { subscribeUrl } from "@/lib/nav";
import { pageAlternates } from "@/lib/seo/alternates";
import { website } from "@/lib/seo/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: await pageAlternates("/") };
}

export default async function HomePage() {
  const [city, locale, t, href, cityName] = await Promise.all([getCity(), getLocale(), getT(), getHref(), getCityName()]);
  // The latest 6 Shorts. The newest is also the player at the top.
  const videos = await latestVideos(6);
  const latest = videos[0];
  const subscribe = subscribeUrl(city.social.youtube);
  const [lng, lat] = city.map.center;

  return (
    <>
      <JsonLd data={website(city, t("meta.description"), LANGUAGE_TAG[locale])} />
      <Hero t={t} href={href} latest={latest ?? null} youtube={city.social.youtube} subscribe={subscribe} channelName={city.channelName} channelHandle={city.channelHandle} />

      <Section id="guides" tone="cream" emoji="🗺️" eyebrow={t("home.guidesEyebrow")} title={t("home.guidesTitle")} lead={t("home.guidesLead")}>
        <GuideCards t={t} href={href} />
      </Section>

      <ChannelSection t={t} videos={videos} locale={locale} subscribe={subscribe} tiktok={city.social.tiktok} more={{ href: href("/videos"), label: t("home.seeAllVideos") }} />

      {/* Live weather: streamed in, so the rest of the page stays static. */}
      {/* The placeholder is as tall as the section on each screen size (measured with the forecast showing), so the page does not jump when it arrives. */}
      <Suspense fallback={<section className="min-h-[73.375rem] bg-sand sm:min-h-[59.25rem] md:min-h-[58.25rem] lg:min-h-[44.375rem]" aria-hidden="true" />}>
        <AboutCity t={t} cityName={cityName} lat={lat} lng={lng} timeZone={city.timezone} locale={locale} />
      </Suspense>
      <HistoryTimeline t={t} cityName={cityName} locale={locale} />
      <MetroBuses t={t} locale={locale} more={{ href: href("/getting-around"), label: t("nav.gettingAround") }} />
      <BusinessBand t={t} href={href("/for-business")} />
    </>
  );
}
