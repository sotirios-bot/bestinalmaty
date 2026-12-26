import { ExternalLink } from "lucide-react";
import { Emphasis } from "@/components/ui/Emphasis";
import { Section } from "@/components/ui/Section";
import type { Locale } from "@/config/cities/schema";
import { BUSES, METRO, TRANSIT_APPS, type MetroStation } from "@/content/almaty/transit";
import type { Translator } from "@/lib/i18n/messages";

const tx = (t: { en: string; ru: string; zh: string }, locale: Locale) => (locale === "ru" ? t.ru : locale === "zh" ? t.zh : t.en);

/** Station name in the page language, plus the name on the signs (Russian, or Kazakh on the Russian page). */
function names(s: MetroStation, locale: Locale): [string, string | null] {
  if (locale === "ru") return [s.ru, s.kk !== s.ru ? s.kk : null];
  return [s.en, s.ru];
}

/** The metro line, the bus routes visitors use most and the apps: the homepage section and the Getting around page. */
export function TransitGuide({ t, locale }: { t: Translator; locale: Locale }) {
  const last = METRO.stations.length - 1;
  return (
    <div className="space-y-10">
      <ul className="flex flex-wrap gap-2">
        {[
          { e: "🕕", text: t("transit.hours", { hours: METRO.hours }) },
          { e: "🚇", text: t("transit.stations", { n: METRO.stations.length, km: new Intl.NumberFormat(locale).format(METRO.lengthKm) }) },
          { e: "💳", text: t("transit.pay") },
        ].map((f) => (
          <li key={f.e} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold shadow-sm">
            <span aria-hidden="true">{f.e}</span> {f.text}
          </li>
        ))}
      </ul>

      <div className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-8">
        <h3 className="flex items-center gap-3 text-2xl">
          <span className="inline-flex h-9 items-center rounded-full bg-coral px-3 text-base font-extrabold">M1</span>
          {t("transit.lineTitle")}
        </h3>
        {/* Wide screens: the line left to right. */}
        <ol className="relative mt-8 hidden grid-cols-12 md:grid" aria-label={t("transit.lineTitle")}>
          <span aria-hidden="true" className="absolute left-[4.17%] right-[4.17%] top-[4.625rem] h-2 rounded-full bg-coral" />
          {METRO.stations.map((s, i) => {
            const [name, local] = names(s, locale);
            const end = i === 0 || i === last;
            return (
              <li key={s.en} className="relative flex flex-col items-center text-center">
                <div className="flex h-16 flex-col justify-end px-1 pb-2">
                  {i % 2 === 0 && (
                    <>
                      <span className="text-sm font-extrabold leading-tight">{name}</span>
                      {local && <span className="text-[11px] leading-tight text-navy-300">{local}</span>}
                    </>
                  )}
                </div>
                <span aria-hidden="true" className={`relative z-10 rounded-full border-4 border-coral bg-white ${end ? "h-7 w-7" : "h-5 w-5"} ${end ? "mt-0" : "mt-1"}`} />
                <div className="flex min-h-16 flex-col justify-start px-1 pt-2">
                  {i % 2 === 1 && (
                    <>
                      <span className="text-sm font-extrabold leading-tight">{name}</span>
                      {local && <span className="text-[11px] leading-tight text-navy-300">{local}</span>}
                    </>
                  )}
                  {s.opened === 2026 && <span className="mx-auto mt-1 rounded-full bg-yellow px-2 text-[11px] font-extrabold">{t("transit.new")}</span>}
                  {s.near && <span className="mt-1 text-[11px] font-bold leading-tight text-coral-700">{tx(s.near, locale)}</span>}
                </div>
              </li>
            );
          })}
        </ol>
        {/* Phones: top to bottom. */}
        <ol className="relative mt-6 space-y-3 md:hidden" aria-label={t("transit.lineTitle")}>
          <span aria-hidden="true" className="absolute bottom-3 left-[0.6rem] top-3 w-1.5 rounded-full bg-coral" />
          {METRO.stations.map((s) => {
            const [name, local] = names(s, locale);
            return (
              <li key={s.en} className="relative flex items-start gap-4">
                <span aria-hidden="true" className="relative z-10 mt-0.5 h-5 w-5 shrink-0 rounded-full border-4 border-coral bg-white" />
                <span>
                  <span className="font-extrabold">{name}</span>
                  {local && <span className="ml-2 text-sm text-navy-300">{local}</span>}
                  {s.opened === 2026 && <span className="ml-2 rounded-full bg-yellow px-2 text-xs font-extrabold">{t("transit.new")}</span>}
                  {s.near && <span className="block text-sm font-bold text-coral-700">{tx(s.near, locale)}</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div>
        <h3 className="text-2xl">🚌 {t("transit.busesTitle")}</h3>
        <p className="mt-2 text-navy-300"><Emphasis text={t("transit.noCash")} /></p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BUSES.map((b) => (
            <li key={b.number} className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)]">
              <span className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl bg-navy px-2 text-2xl font-extrabold text-white" aria-label={t("transit.bus", { n: b.number })}>
                {b.number}
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-extrabold leading-snug">
                  <span aria-hidden="true" className="mr-1">{b.emoji}</span>
                  {tx(b.route, locale)}
                </span>
                <span className="mt-1 block text-navy-300">{tx(b.note, locale)}</span>
                {b.check && <span className="mt-2 inline-block rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-extrabold">{t("transit.check")}</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-navy-300">{t("transit.checkNote")}</p>
      </div>

      <div>
        <h3 className="text-2xl">📲 {t("transit.appsTitle")}</h3>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TRANSIT_APPS.map((a) => (
            <li key={a.name}>
              <a href={a.url} target="_blank" rel="noopener nofollow" className="group flex h-full items-center gap-3 rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]">
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-2xl">{a.emoji}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 font-extrabold">{a.name} <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" /></span>
                  <span className="block text-sm text-navy-300">{tx(a.what, locale)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Homepage section around the transit guide. */
export function MetroBuses({ t, locale, more }: { t: Translator; locale: Locale; more: { href: string; label: string } }) {
  return (
    <Section id="metro" tone="coral" emoji="🚇" eyebrow={t("transit.eyebrow")} title={t("transit.title")} lead={t("transit.lead")} more={more}>
      <TransitGuide t={t} locale={locale} />
    </Section>
  );
}
