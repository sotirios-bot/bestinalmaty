import { Emphasis } from "@/components/ui/Emphasis";
import { Photo } from "@/components/ui/Photo";
import { Section } from "@/components/ui/Section";
import type { Locale } from "@/config/cities/schema";
import { cityFacts, PHOTOS } from "@/content";
import type { Translator } from "@/lib/i18n/messages";

/** Homepage: the city's short history as a swipeable timeline with old and new photos. */
export function HistoryTimeline({ t, cityName, locale }: { t: Translator; cityName: string; locale: Locale }) {
  const steps = cityFacts(locale).timeline;
  return (
    <Section id="history" tone="cream" emoji="📜" eyebrow={t("about.historyEyebrow")} title={t("about.historyTitle", { city: cityName })} lead={t("about.historyLead")}>
      <div className="relative -mx-4 sm:-mx-6">
        <div aria-hidden="true" className="absolute left-0 right-0 top-[1.15rem] h-1 bg-gradient-to-r from-coral via-yellow to-coral" />
        <ol className="relative flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 sm:scroll-px-6 sm:px-6 [scrollbar-width:thin]">
          {steps.map((s) => {
            const photo = s.photo ? PHOTOS[s.photo] : undefined;
            return (
              <li key={s.year} className="w-72 shrink-0 snap-start sm:w-80">
                <p className="relative inline-flex items-center gap-2 rounded-full bg-navy px-4 py-1.5 font-extrabold text-white shadow-[var(--shadow-soft)]">
                  <span aria-hidden="true">{s.emoji}</span> {s.year}
                </p>
                <div className="mt-4 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
                  {photo && <Photo photo={photo} alt={s.title} sizes="20rem" className="aspect-[16/10] w-full" />}
                  <div className="p-5">
                    <h3 className="text-xl">{s.title}</h3>
                    <p className="mt-2 leading-relaxed">
                      <Emphasis text={s.text} />
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-2 text-sm text-navy-300">{t("about.historySwipe")}</p>
    </Section>
  );
}
