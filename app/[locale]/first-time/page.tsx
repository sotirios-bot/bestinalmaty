import type { Metadata } from "next";
import { CalendarDays, Check, MessageSquareText } from "lucide-react";
import { GuideHeader } from "@/components/guide/GuideHeader";
import { GuideSections, SectionNav } from "@/components/guide/GuideSections";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { Sources } from "@/components/guide/Sources";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { GUIDES_CHECKED, guidesText } from "@/content";
import { CLIMATE, PHRASES, SEASON_SOURCES } from "@/content/almaty/guides";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/first-time";

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).firstTime;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

export default async function FirstTimePage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const page = guidesText(locale).firstTime;
  const when = page.when;
  // On the Russian page the meanings are already in Russian, so the Russian column would repeat them.
  const showRussian = locale !== "ru";
  const monthName = (i: number) => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, i, 15)));
  const deg = (c: number) => {
    const r = Math.round(c);
    return `${r < 0 ? "−" : r > 0 ? "+" : ""}${Math.abs(r)}°`;
  };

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
        <SectionNav sections={page.sections} label={t("guide.onThisPage")} extra={[{ id: "when", title: when.title }, { id: "phrases", title: page.phrases.title }]} />

        <div className="mt-10">
          <GuideSections sections={page.sections} t={t} />
        </div>

        <section id="when" className="mt-14 scroll-mt-24" aria-labelledby="when-title">
          <h2 id="when-title" className="flex items-center gap-3 text-3xl sm:text-4xl">
            <CalendarDays className="h-8 w-8" aria-hidden="true" /> {when.title}
          </h2>
          <p className="mt-3 max-w-3xl text-lg">{when.lead}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {when.seasons.map((s) => (
              <article key={s.id} className="flex flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5">
                <h3 className="text-xl">{s.name}</h3>
                <p className="mt-1 text-sm font-bold uppercase tracking-widest text-navy-300">{s.months}</p>
                <ul className="mt-3 space-y-1.5">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <Sources sources={SEASON_SOURCES} t={t} className="mt-3" />

          <div className="mt-8 rounded-[var(--radius-card)] border-2 border-navy bg-white p-5 sm:p-6">
            <h3 className="text-2xl">{when.climateTitle}</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-center tabular-nums">
                <caption className="sr-only">{when.climateTitle}</caption>
                <thead>
                  <tr className="border-b-2 border-navy">
                    <th scope="col" className="py-2 pr-3 text-left">{when.month}</th>
                    {CLIMATE.high.map((_, i) => (
                      <th key={i} scope="col" className="px-1 py-2 font-bold">{monthName(i)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line">
                    <th scope="row" className="py-2 pr-3 text-left">{when.high}</th>
                    {CLIMATE.high.map((v, i) => <td key={i} className="px-1 py-2 font-semibold">{deg(v)}</td>)}
                  </tr>
                  <tr className="border-b border-line">
                    <th scope="row" className="py-2 pr-3 text-left">{when.low}</th>
                    {CLIMATE.low.map((v, i) => <td key={i} className="px-1 py-2">{deg(v)}</td>)}
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-3 text-left">{when.rain}</th>
                    {CLIMATE.rainMm.map((v, i) => <td key={i} className="px-1 py-2">{v}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-navy-300">{when.climateNote}</p>
            <Sources sources={[CLIMATE.source]} t={t} className="mt-2" />
          </div>
        </section>

        <section id="phrases" className="mt-14 scroll-mt-24" aria-labelledby="phrases-title">
          <h2 id="phrases-title" className="flex items-center gap-3 text-3xl sm:text-4xl">
            <MessageSquareText className="h-8 w-8" aria-hidden="true" /> {page.phrases.title}
          </h2>
          <p className="mt-3 max-w-3xl text-lg">{page.phrases.lead}</p>
          <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border-2 border-navy bg-white">
            <table className="w-full min-w-[32rem] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-navy bg-grey">
                  <th scope="col" className="p-3">{page.phrases.meaning}</th>
                  <th scope="col" className="p-3">{page.phrases.kazakh}</th>
                  {showRussian && <th scope="col" className="p-3">{page.phrases.russian}</th>}
                </tr>
              </thead>
              <tbody>
                {PHRASES.map((p, i) => (
                  <tr key={p.kk} className="border-b border-line last:border-0">
                    <th scope="row" className="p-3 font-semibold">{page.phrases.meanings[i]}</th>
                    <td className="p-3">
                      <span lang="kk" className="block font-semibold">{p.kk}</span>
                      <span className="block text-sm text-navy-300">{p.kkLatin}</span>
                    </td>
                    {showRussian && (
                      <td className="p-3">
                        <span lang="ru" className="block font-semibold">{p.ru}</span>
                        <span className="block text-sm text-navy-300">{p.ruLatin}</span>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <RelatedGuides t={t} href={href} current={PATH} />
    </>
  );
}
