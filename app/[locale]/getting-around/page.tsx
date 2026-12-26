import type { Metadata } from "next";
import { GuideSections } from "@/components/guide/GuideSections";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { TransitGuide } from "@/components/home/MetroBuses";
import { JsonLd } from "@/components/seo/JsonLd";
import { Emphasis } from "@/components/ui/Emphasis";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { GUIDES_CHECKED, guidesText } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/getting-around";

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).gettingAround;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

/** Getting around: quick answers first, then the metro and buses, then taxis, cable cars, the airport and trains. */
export default async function GettingAroundPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const page = guidesText(locale).gettingAround;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(city, { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED }),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: page.title }]} emoji="🚇" title={page.title} lead={page.lead}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {page.quick.map((q) => (
            <li key={q.q}>
              <a href={q.href} className="flex h-full gap-3 rounded-2xl bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[var(--shadow-soft)]">
                <span aria-hidden="true" className="text-3xl">{q.emoji}</span>
                <span>
                  <span className="block text-lg font-extrabold leading-tight">{q.q}</span>
                  <span className="mt-1 block"><Emphasis text={q.a} /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      <Section id="metro" tone="coral" emoji="🚇" title={t("transit.title")} lead={t("transit.lead")}>
        <TransitGuide t={t} locale={locale} />
      </Section>

      <Section id="more" tone="cream" title={t("guide.moreWays")}>
        <GuideSections sections={page.sections} t={t} href={href} />
      </Section>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
