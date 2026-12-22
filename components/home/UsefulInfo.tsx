import Image from "next/image";
import { Bus, Car, Check, CreditCard, ExternalLink, Info, Phone, Plug, Smartphone, UtensilsCrossed, Wallet } from "lucide-react";
import { container } from "@/components/ui/styles";
import type { Locale } from "@/config/cities/schema";
import { usefulInfo } from "@/content";
import { withColon } from "@/lib/i18n/locales";
import type { Translator } from "@/lib/i18n/messages";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  sim: Smartphone,
  taxi: Car,
  fare: Wallet,
  food: UtensilsCrossed,
  money: CreditCard,
  transport: Bus,
  emergency: Phone,
  plugs: Plug,
};

/** Homepage: what a visitor needs on day one, as short bullet points. */
export function UsefulInfo({ t, cityName, locale }: { t: Translator; cityName: string; locale: Locale }) {
  const info = usefulInfo(locale);
  return (
    <section className="border-t-2 border-navy bg-grey py-16" aria-labelledby="useful">
      <div className={container}>
        <h2 id="useful" className="text-3xl sm:text-4xl">{t("useful.title", { city: cityName })}</h2>
        <p className="mt-2 text-lg text-navy-300">{t("useful.lead")}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {info.sections.map((s) => {
            const Icon = ICONS[s.key] ?? Info;
            return (
              <li key={s.key} className="flex flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5">
                <h3 className="flex items-center gap-2 text-xl">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-yellow">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {s.title}
                </h3>
                <div className="mt-3 flex gap-3">
                  <ul className="flex-1 space-y-1.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  {s.image === "plug" && <Image src="/img/plug-type-cf.svg" alt={t("useful.plugAlt")} width={72} height={72} className="h-18 w-18 shrink-0" />}
                </div>
                {s.links && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {s.links.map((l) => (
                      <li key={l.url}>
                        <a href={l.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 rounded-full border-2 border-navy px-3 py-1 text-sm font-bold hover:bg-yellow">
                          {l.name} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {s.source && (
                  <p className="mt-auto pt-3 text-xs text-navy-300">
                    {withColon(t("about.source"), locale)}<a href={s.source.url} target="_blank" rel="noopener" className="underline">{s.source.label}</a>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
