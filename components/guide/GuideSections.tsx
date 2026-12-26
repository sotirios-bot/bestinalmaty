import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Emphasis } from "@/components/ui/Emphasis";
import { EmojiBubble } from "@/components/ui/Section";
import { SECTION_EXTRAS } from "@/content/almaty/guides";
import type { GuideSection } from "@/content/types";
import type { Translator } from "@/lib/i18n/messages";

/** The emoji for each section id of the First-time and Getting around pages. */
export const SECTION_EMOJI: Record<string, string> = {
  arrival: "✈️",
  mountains: "🏔️",
  food: "🍲",
  places: "📍",
  taxis: "🚕",
  "cable-cars": "🚡",
  airport: "✈️",
  trains: "🚆",
};
const TONES = ["yellow", "coral", "navy"] as const;

const CHIP = "inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1.5 text-sm font-bold ring-1 ring-navy/10 transition hover:bg-yellow";

/** Guide sections as cards: an emoji, a title, short points with the key words in bold, then any useful links. */
export function GuideSections({ sections, t, href }: { sections: GuideSection[]; t: Translator; href: (path: string) => string }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {sections.map((s, i) => {
        const links = SECTION_EXTRAS[s.id]?.links ?? [];
        return (
          <section key={s.id} id={s.id} className="scroll-mt-24 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-7" aria-labelledby={`${s.id}-title`}>
            <div className="flex items-center gap-4">
              <EmojiBubble emoji={SECTION_EMOJI[s.id] ?? "📌"} tone={TONES[i % TONES.length]} size="lg" />
              <h2 id={`${s.id}-title`} className="text-2xl">{s.title}</h2>
            </div>
            {s.lead && <p className="mt-4 text-lg"><Emphasis text={s.lead} /></p>}
            <ul className="mt-4 space-y-2.5">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-coral" />
                  <span><Emphasis text={p} /></span>
                </li>
              ))}
            </ul>
            {links.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {links.map((l) => {
                  const text = "label" in l ? t(l.label) : l.name;
                  return (
                    <li key={"url" in l ? l.url : l.path}>
                      {"url" in l ? (
                        <a href={l.url} target="_blank" rel="noopener nofollow" className={CHIP}>
                          {text} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link href={href(l.path)} className={CHIP}>
                          {text} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
