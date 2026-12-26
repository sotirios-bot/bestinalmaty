import type { Metadata } from "next";
import { GuideSections, SECTION_EMOJI } from "@/components/guide/GuideSections";
import { RelatedGuides } from "@/components/guide/RelatedGuides";
import { JsonLd } from "@/components/seo/JsonLd";
import { Emphasis } from "@/components/ui/Emphasis";
import { PageHero, QuickTiles } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { GUIDES_CHECKED, guidesText } from "@/content";
import { CLIMATE } from "@/content/almaty/guides";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs, guideJsonLd } from "@/lib/seo/jsonld";

const PATH = "/first-time";
const SEASON_EMOJI: Record<string, string> = { spring: "🌸", summer: "☀️", autumn: "🍂", winter: "❄️" };
/** The temperature scale of the climate chart, in °C. */
const SCALE = { min: -12, max: 32 };

export async function generateMetadata(): Promise<Metadata> {
  const page = guidesText(await getLocale()).firstTime;
  return { title: page.metaTitle, description: page.metaDescription, alternates: await pageAlternates(PATH), openGraph: { title: page.metaTitle, description: page.metaDescription } };
}

export default async function FirstTimePage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const page = guidesText(locale).firstTime;
  const when = page.when;
  const monthName = (i: number) => new Intl.DateTimeFormat(LANGUAGE_TAG[locale], { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, i, 15)));
  // The chart's columns are narrow on phones: three letters and no dot, so "нояб." becomes "ноя".
  const monthChart = (i: number) => monthName(i).replace(/\.$/, "").slice(0, 3);
  const deg = (c: number) => {
    const r = Math.round(c);
    return `${r < 0 ? "−" : ""}${Math.abs(r)}°`;
  };
  const pct = (c: number) => ((c - SCALE.min) / (SCALE.max - SCALE.min)) * 100;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: page.title, path: href(PATH) }]),
          ...guideJsonLd(city, { path: href(PATH), title: page.title, description: page.metaDescription, language: LANGUAGE_TAG[locale], checked: GUIDES_CHECKED }),
        ]}
      />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: page.title }]} emoji="🧭" title={page.title} lead={page.lead}>
        <QuickTiles
          label={t("guide.onThisPage")}
          items={[
            ...page.sections.map((s) => ({ href: `#${s.id}`, emoji: SECTION_EMOJI[s.id] ?? "📌", label: s.title })),
            { href: "#when", emoji: "🌤️", label: when.title },
          ]}
        />
      </PageHero>

      <Section id="basics" tone="cream" title={t("guide.essentials")}>
        <GuideSections sections={page.sections} t={t} href={href} />
      </Section>

      <Section id="when" tone="sand" emoji="🌤️" title={when.title} lead={when.lead}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {when.seasons.map((s) => (
            <li key={s.id} className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)]">
              <p className="text-4xl" aria-hidden="true">{SEASON_EMOJI[s.id]}</p>
              <h3 className="mt-3 text-2xl">{s.name}</h3>
              <p className="font-bold text-coral-700">{s.months}</p>
              <ul className="mt-3 space-y-2">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    <span><Emphasis text={p} /></span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="mt-10 rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-8">
          <h3 className="text-2xl">{when.climateTitle}</h3>
          <p className="mt-1 text-navy-300">{when.climateNote}</p>
          <ol className="mt-6 grid grid-cols-12 gap-0.5 sm:gap-3" aria-hidden="true">
            {CLIMATE.high.map((h, i) => {
              const l = CLIMATE.low[i];
              return (
                <li key={i} className="flex flex-col items-center text-center">
                  <span className="text-[11px] font-extrabold text-coral-700 sm:text-sm">{deg(h)}</span>
                  <span className="relative mt-1 h-36 w-full max-w-9 rounded-full bg-cream sm:h-44">
                    <span
                      className="absolute inset-x-0 rounded-full"
                      style={{ bottom: `${pct(l)}%`, top: `${100 - pct(h)}%`, background: `linear-gradient(to top, #8fb3d9, ${h > 20 ? "#f07c5c" : h > 8 ? "#fec50c" : "#8fb3d9"})` }}
                    />
                  </span>
                  <span className="mt-1 text-[11px] text-navy-300 sm:text-sm">{deg(l)}</span>
                  <span className="mt-2 whitespace-nowrap text-[10px] font-bold sm:text-sm">{monthChart(i)}</span>
                  <span className="flex flex-col items-center text-[10px] leading-tight text-navy-300 sm:flex-row sm:text-xs">💧<span>{CLIMATE.rainMm[i]}</span></span>
                </li>
              );
            })}
          </ol>
          {/* For screen readers. The wrapper hides it: a table ignores the 1px width of sr-only and would widen the page on phones. */}
          <div className="sr-only">
            <table>
              <caption>{when.climateTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">{when.month}</th>
                  <th scope="col">{when.high}</th>
                  <th scope="col">{when.low}</th>
                  <th scope="col">{when.rain}</th>
                </tr>
              </thead>
              <tbody>
                {CLIMATE.high.map((h, i) => (
                  <tr key={i}>
                    <th scope="row">{monthName(i)}</th>
                    <td>{deg(h)}</td>
                    <td>{deg(CLIMATE.low[i])}</td>
                    <td>{CLIMATE.rainMm[i]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <span className="font-extrabold text-coral-700">▲ {when.high}</span>
            <span className="text-navy-300">▼ {when.low}</span>
            <span className="text-navy-300">💧 {when.rain}</span>
          </p>
        </div>
      </Section>

      <RelatedGuides t={t} href={href} current={PATH} tone="cream" />
    </>
  );
}
