import { Clapperboard, Map as MapIcon, Store, ThumbsUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";

const PILLARS: { key: "explore" | "vote" | "watch" | "listed"; icon: LucideIcon }[] = [
  { key: "explore", icon: MapIcon },
  { key: "vote", icon: ThumbsUp },
  { key: "watch", icon: Clapperboard },
  { key: "listed", icon: Store },
];

/** Decorative pins on the hero panel: positions are purely visual, not places. */
const DECOR_PINS = [
  { left: "18%", top: "58%", delay: "200ms", size: "h-12 w-10" },
  { left: "46%", top: "44%", delay: "450ms", size: "h-16 w-12" },
  { left: "70%", top: "62%", delay: "700ms", size: "h-10 w-8" },
  { left: "32%", top: "72%", delay: "950ms", size: "h-9 w-7" },
];

export default async function HomePage() {
  const t = await getT();

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-navy bg-yellow">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-20">
          <div className="animate-rise">
            <p className="inline-block rounded-full border-2 border-navy bg-white px-4 py-1 text-sm font-bold uppercase tracking-widest">
              {t("home.eyebrow")}
            </p>
            <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl">{t("home.title")}</h1>
            <p className="mt-6 max-w-xl text-lg font-medium sm:text-xl">{t("home.lead")}</p>
          </div>

          {/* Placeholder for the 3D map hero (M2). */}
          <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-2 border-navy bg-navy shadow-[var(--shadow-pop)]">
            <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
              <path d="M0 170 L60 90 L95 130 L150 50 L205 120 L245 80 L300 140 L345 95 L400 150 V300 H0Z" fill="var(--color-navy-700)" />
              <path d="M150 50 L170 78 L158 74 L150 86 L141 72 L132 76Z M245 80 L258 98 L248 96 L240 104 L236 92Z" fill="var(--color-white)" opacity="0.9" />
              <path d="M0 210 Q100 180 200 205 T400 195 V300 H0Z" fill="var(--color-yellow)" opacity="0.18" />
              <g stroke="var(--color-yellow)" strokeOpacity="0.35" strokeWidth="1.5" fill="none">
                <path d="M20 250 H380 M60 225 V295 M140 215 V295 M220 210 V295 M300 215 V295 M40 275 H360" />
              </g>
            </svg>
            {DECOR_PINS.map((p, i) => (
              <span key={i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: p.left, top: p.top }} aria-hidden="true">
                <BrandMark className={`${p.size} animate-pin-drop drop-shadow-lg`} style={{ animationDelay: p.delay }} pinFill="var(--color-yellow)" />
              </span>
            ))}
            <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 px-4 py-3 text-sm font-semibold sm:text-base">
              {t("home.mapComingSoon")}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="pillars-title">
        <h2 id="pillars-title" className="text-4xl sm:text-5xl">{t("home.pillarsTitle")}</h2>
        <ol className="mt-10 divide-y-2 divide-navy border-y-2 border-navy">
          {PILLARS.map(({ key, icon: Icon }, i) => (
            <li key={key} className="group grid grid-cols-[auto_1fr] items-center gap-5 py-7 sm:grid-cols-[5rem_auto_1fr] sm:gap-8">
              <span className="hidden text-5xl font-extrabold tabular-nums text-navy/20 sm:block" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-navy bg-yellow transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:-rotate-6 group-hover:scale-110">
                <Icon className="h-8 w-8" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-3xl">{t(`home.pillars.${key}.title` as MessageKey)}</h3>
                <p className="mt-1 text-lg text-navy-300">{t(`home.pillars.${key}.body` as MessageKey)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
