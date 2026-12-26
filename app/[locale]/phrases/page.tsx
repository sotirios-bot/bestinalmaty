import type { Metadata } from "next";
import { Phrasebook, type PhrasebookLabels } from "@/components/guide/Phrasebook";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { JsonLd } from "@/components/seo/JsonLd";
import { Emphasis } from "@/components/ui/Emphasis";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { GUIDES_CHECKED } from "@/content";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import type { Translator } from "@/lib/i18n/messages";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/phrases";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("phrases.metaTitle"), description: t("phrases.metaDescription"), alternates: await pageAlternates(PATH), openGraph: { title: t("phrases.metaTitle"), description: t("phrases.metaDescription") } };
}

const labels = (t: Translator): PhrasebookLabels => ({
  topics: t("phrases.topics"),
  groups: { basics: t("phrases.basics"), around: t("phrases.around"), food: t("phrases.food"), help: t("phrases.help"), numbers: t("phrases.numbers") },
  russian: t("phrases.russian"),
  kazakh: t("phrases.kazakh"),
  listen: t("phrases.listen"),
  showBig: t("phrases.showBig"),
  close: t("phrases.close"),
  bigHint: t("phrases.bigHint"),
});

export default async function PhrasesPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const tips = [
    { emoji: "🇰🇿", text: t("phrases.tipKazakh") },
    { emoji: "🗣️", text: t("phrases.tipRussian") },
    { emoji: "📱", text: t("phrases.tipApp") },
  ];
  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: t("phrases.title"), path: href(PATH) }]),
          ...guideJsonLd(city, { path: href(PATH), title: t("phrases.title"), description: t("phrases.metaDescription"), language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED }),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("phrases.title") }]} emoji="💬" title={t("phrases.title")} lead={t("phrases.lead")}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {tips.map((tip) => (
            <li key={tip.emoji} className="flex gap-3 rounded-2xl bg-white/85 p-4 shadow-sm">
              <span aria-hidden="true" className="text-2xl">{tip.emoji}</span>
              <span className="font-semibold"><Emphasis text={tip.text} /></span>
            </li>
          ))}
        </ul>
      </PageHero>
      <Section id="phrases" tone="cream" title={t("phrases.listTitle")} lead={t("phrases.listLead")}>
        <Phrasebook locale={locale} labels={labels(t)} />
      </Section>
      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
