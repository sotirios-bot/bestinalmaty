import { Check, ExternalLink } from "lucide-react";
import { SECTION_EXTRAS } from "@/content/almaty/guides";
import type { GuideSection } from "@/content/types";
import type { Translator } from "@/lib/i18n/messages";
import { Sources } from "./Sources";

/** Guide sections as cards: a title, short points, then the links and sources kept for that section id. */
export function GuideSections({ sections, t }: { sections: GuideSection[]; t: Translator }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {sections.map((s) => {
        const { links = [], sources = [] } = SECTION_EXTRAS[s.id] ?? {};
        return (
          <section key={s.id} id={s.id} className="scroll-mt-24 rounded-[var(--radius-card)] border-2 border-navy bg-white p-5 sm:p-6" aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`} className="text-2xl">{s.title}</h2>
            {s.lead && <p className="mt-2 text-lg">{s.lead}</p>}
            <ul className="mt-4 space-y-1.5">
              {s.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            {links.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 rounded-full border-2 border-navy px-3 py-1 text-sm font-bold hover:bg-yellow">
                      {"label" in l ? t(l.label) : l.name} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <Sources sources={sources} t={t} className="mt-4" />
          </section>
        );
      })}
    </div>
  );
}

/** Chips that jump to each section. */
export function SectionNav({ sections, label, extra = [] }: { sections: { id: string; title: string }[]; label: string; extra?: { id: string; title: string }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {[...sections, ...extra].map((s) => (
        <a key={s.id} href={`#${s.id}`} className="rounded-full border-2 border-navy bg-white px-4 py-2 font-bold hover:bg-yellow">
          {s.title}
        </a>
      ))}
    </nav>
  );
}
