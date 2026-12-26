import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmojiBubble } from "@/components/ui/Section";
import { container } from "@/components/ui/styles";
import type { Translator } from "@/lib/i18n/messages";
import { GUIDES } from "@/lib/nav";

const TONES = ["yellow", "coral", "navy"] as const;

/** The guides as tiles: the homepage and the foot of every guide. */
export function GuideCards({ t, href, except }: { t: Translator; href: (p: string) => string; except?: string }) {
  const guides = GUIDES.filter((g) => g.live && g.path !== except);
  // An odd number of tiles: the first one is twice as wide, so every row is full.
  const odd = guides.length % 2 === 1;
  return (
    // grid-cols-1 lets the column shrink on a small phone: a long Russian word is hyphenated instead of widening the page.
    <ul className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${odd ? "lg:grid-cols-3" : ""}`}>
      {guides.map((g, i) => (
        <li key={g.path} className={odd && i === 0 ? "sm:col-span-2" : undefined}>
          <Link href={href(g.path)} className="group flex h-full items-start gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
            <EmojiBubble emoji={g.emoji} tone={TONES[i % TONES.length]} size="lg" />
            <span className="min-w-0 flex-1 break-words hyphens-auto">
              <span className="flex items-center gap-1 text-lg font-extrabold">
                {t(g.labelKey)}
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
              <span className="mt-1 block text-navy-300">{t(g.subKey)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** `tone` is the opposite of the section above it, so two bands of the same colour never touch. */
export function RelatedGuides({ t, href, current, tone = "sand" }: { t: Translator; href: (p: string) => string; current: string; tone?: "cream" | "sand" }) {
  return (
    <section className={`${tone === "cream" ? "bg-cream" : "bg-sand"} py-14 sm:py-20`} aria-labelledby="related-guides">
      <div className={container}>
        <p className="text-sm font-extrabold uppercase tracking-widest text-coral-700">{t("nav.guides")}</p>
        <h2 id="related-guides" className="mt-2 text-3xl sm:text-4xl">{t("guide.related")}</h2>
        <div className="mt-8">
          <GuideCards t={t} href={href} except={current} />
        </div>
      </div>
    </section>
  );
}
