import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { Emphasis } from "@/components/ui/Emphasis";
import { EmojiBubble, Section } from "@/components/ui/Section";
import type { Locale } from "@/config/cities/schema";
import { usefulInfo } from "@/content";
import type { Translator } from "@/lib/i18n/messages";

const TONES = ["yellow", "coral", "navy"] as const;

/** Homepage: what a visitor needs on day one. Six cards, the key part of each point in bold. */
export function UsefulInfo({ t, cityName, locale }: { t: Translator; cityName: string; locale: Locale }) {
  const info = usefulInfo(locale);
  return (
    <Section id="useful" tone="white" emoji="🧳" eyebrow={t("useful.eyebrow")} title={t("useful.title", { city: cityName })} lead={t("useful.lead")}>
      <nav aria-label={t("useful.jump")} className="-mt-2 mb-6 flex flex-wrap gap-2">
        {info.sections.map((s) => (
          <a key={s.key} href={`#useful-${s.key}`} className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-sm font-bold hover:bg-coral-100">
            <span aria-hidden="true">{s.emoji}</span> {s.title}
          </a>
        ))}
      </nav>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {info.sections.map((s, i) => (
          <li key={s.key} id={`useful-${s.key}`} className="flex scroll-mt-24 flex-col rounded-[var(--radius-card)] border border-line bg-cream p-6">
            <h3 className="flex items-center gap-3 text-xl">
              <EmojiBubble emoji={s.emoji} tone={TONES[i % TONES.length]} />
              {s.title}
            </h3>
            <div className="mt-4 flex gap-3">
              <ul className="flex-1 space-y-2">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2 leading-snug">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    <span><Emphasis text={p} /></span>
                  </li>
                ))}
              </ul>
              {s.image === "plug" && <Image src="/img/plug-type-cf.svg" alt={t("useful.plugAlt")} width={72} height={72} className="h-18 w-18 shrink-0" />}
            </div>
            {s.links && (
              <ul className="mt-auto flex flex-wrap gap-2 pt-4">
                {s.links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-bold shadow-sm hover:bg-yellow">
                      {l.name} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
