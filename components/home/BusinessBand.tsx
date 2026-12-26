import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { btn, container } from "@/components/ui/styles";
import type { Translator } from "@/lib/i18n/messages";

/** "Get a video about your business on our channel!": the band above the footer. */
export function BusinessBand({ t, href }: { t: Translator; href: string }) {
  return (
    <section aria-labelledby="business-title" className="bg-cream py-14 sm:py-20">
      <div className={container}>
        <div className="relative overflow-hidden rounded-[2rem] bg-coral p-8 sm:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-yellow/60 blur-2xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-widest">{t("home.businessEyebrow")}</p>
              <h2 id="business-title" className="mt-2 text-3xl sm:text-5xl">{t("home.businessTitle")}</h2>
              <p className="mt-4 max-w-xl text-lg font-medium">{t("home.businessBody")}</p>
              <Link href={href} className={`${btn.primary} mt-7 px-6 py-3 text-lg`}>
                {t("home.businessCta")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            <ul aria-hidden="true" className="hidden grid-cols-2 gap-3 text-center lg:grid">
              {["🎬", "📱", "▶️", "🎵"].map((e, i) => (
                <li key={e} className={`flex aspect-square items-center justify-center rounded-3xl bg-white/70 text-5xl shadow-[var(--shadow-soft)] ${i % 2 ? "translate-y-4" : "-translate-y-2"}`}>
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
