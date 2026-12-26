import type { Metadata } from "next";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { VisaChecker, type VisaLabels } from "@/components/guide/VisaChecker";
import { JsonLd } from "@/components/seo/JsonLd";
import { Emphasis } from "@/components/ui/Emphasis";
import { PageHero } from "@/components/ui/PageHero";
import { EmojiBubble, Section } from "@/components/ui/Section";
import { GUIDES_CHECKED } from "@/content";
import { POPULAR_PASSPORTS, VISA_RULES } from "@/content/almaty/visas";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import type { Translator } from "@/lib/i18n/messages";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/visa";
/** Not in the Foreign Ministry's table: the checker says to ask an embassy. */
const UNLISTED = ["PS", "XK"];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("visa.metaTitle"), description: t("visa.metaDescription"), alternates: await pageAlternates(PATH), openGraph: { title: t("visa.metaTitle"), description: t("visa.metaDescription") } };
}

function visaLabels(t: Translator): VisaLabels {
  const r = (k: "free" | "evisa" | "visa" | "arrival" | "unknown") => ({ title: t(`visa.${k}Title`), body: t(`visa.${k}Body`) });
  return {
    passport: t("visa.passport"),
    choose: t("visa.choose"),
    popular: t("visa.popular"),
    result: { free: r("free"), evisa: r("evisa"), visa: r("visa"), arrival: r("arrival"), unknown: r("unknown") },
    days: t("visa.days"),
    notes: { cap90: t("visa.noteCap90"), cap42: t("visa.noteCap42"), china: t("visa.noteChina"), pakistan: t("visa.notePakistan"), mauritius: t("visa.noteMauritius") },
    qazetaTitle: t("visa.qazetaTitle"),
    qazetaBody: t("visa.qazetaBody"),
    qazetaExempt: t("visa.qazetaExempt"),
    qazetaCta: t("visa.qazetaCta"),
    evisaCta: t("visa.evisaCta"),
    tableCta: t("visa.tableCta"),
    share: t("visa.share"),
    copied: t("visa.copied"),
  };
}

/** The visa checker: pick your passport, see what you need. */
export default async function VisaPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  // Country names in the page language, worked out here so the server and the browser agree (no long dashes).
  const names = new Intl.DisplayNames([LANGUAGE_TAG[locale]], { type: "region" });
  const countries = [...Object.keys(VISA_RULES), ...UNLISTED]
    .map((code) => ({ code, name: (names.of(code) ?? code).replace(" — ", "-") }))
    .sort((a, b) => a.name.localeCompare(b.name, LANGUAGE_TAG[locale]));
  const facts = [
    { emoji: "🏨", tone: "yellow", title: t("visa.registerTitle"), body: t("visa.registerBody") },
    { emoji: "📱", tone: "coral", title: t("visa.qazetaTitle"), body: t("visa.qazetaMore") },
    { emoji: "📝", tone: "navy", title: t("visa.evisaTitle"), body: t("visa.evisaMore") },
  ] as const;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: t("visa.title"), path: href(PATH) }]),
          ...guideJsonLd(city, { path: href(PATH), title: t("visa.title"), description: t("visa.metaDescription"), language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED }),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("visa.title") }]} emoji="🛂" title={t("visa.title")} lead={t("visa.lead")} />

      <Section id="check" tone="cream" title={t("visa.checkTitle")}>
        <VisaChecker countries={countries} popular={POPULAR_PASSPORTS} labels={visaLabels(t)} />
        <p className="mt-6 text-sm text-navy-300">{t("visa.disclaimer")}</p>
      </Section>

      <Section id="know" tone="sand" emoji="💡" title={t("visa.knowTitle")}>
        <ul className="grid gap-5 md:grid-cols-3">
          {facts.map((f) => (
            <li key={f.title} className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)]">
              <EmojiBubble emoji={f.emoji} tone={f.tone} size="lg" />
              <h3 className="mt-4 text-xl">{f.title}</h3>
              <p className="mt-2"><Emphasis text={f.body} /></p>
            </li>
          ))}
        </ul>
      </Section>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
