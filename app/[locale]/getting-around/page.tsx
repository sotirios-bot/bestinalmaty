import type { Metadata } from "next";
import { GuideHeader } from "@/components/guide/GuideHeader";
import { GuideSections, SectionNav } from "@/components/guide/GuideSections";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { TransitMap } from "@/components/home/TransitMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { GUIDES_CHECKED, guidesText } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getCityName, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/getting-around";

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).gettingAround;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

export default async function GettingAroundPage() {
  const [city, locale, t, href, cityName] = await Promise.all([getCity(), getLocale(), getT(), getHref(), getCityName()]);
  const page = guidesText(locale).gettingAround;
  const [lng, lat] = city.map.center;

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
        <SectionNav sections={page.sections} label={t("guide.onThisPage")} />
        <div className="mt-10">
          <GuideSections sections={page.sections} t={t} />
        </div>
      </div>
      <TransitMap t={t} cityName={cityName} lat={lat} lng={lng} />
      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
