import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { container } from "@/components/ui/styles";
import type { Translator } from "@/lib/i18n/messages";
import { GUIDES } from "@/lib/nav";

/** The other guides, as cards (also used on the homepage). */
export function GuideCards({ t, href, except }: { t: Translator; href: (p: string) => string; except?: string }) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${except ? "lg:grid-cols-4" : "lg:grid-cols-5"}`}>
      {GUIDES.filter((g) => g.live && g.path !== except).map((g) => (
        <li key={g.path}>
          <Link href={href(g.path)} className="group flex h-full flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]">
            <span className="text-xl font-extrabold">{t(g.labelKey)}</span>
            <span className="mt-2 text-navy-300">{t(g.subKey)}</span>
            <ArrowRight className="mt-auto h-5 w-5 pt-1 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function RelatedGuides({ t, href, current }: { t: Translator; href: (p: string) => string; current: string }) {
  return (
    <section className="border-t-2 border-navy bg-grey py-14" aria-labelledby="related-guides">
      <div className={container}>
        <h2 id="related-guides" className="text-3xl">{t("guide.related")}</h2>
        <div className="mt-6">
          <GuideCards t={t} href={href} except={current} />
        </div>
      </div>
    </section>
  );
}
