import { Bus, CreditCard, ExternalLink, Info, Phone, Plug, Smartphone, Car, UtensilsCrossed, Wallet } from "lucide-react";
import { container } from "@/components/ui/styles";
import { USEFUL_INFO } from "@/content";
import type { Translator } from "@/lib/i18n/messages";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  sim: Smartphone,
  taxi: Car,
  fare: Wallet,
  food: UtensilsCrossed,
  money: CreditCard,
  transport: Bus,
  emergency: Phone,
  practical: Plug,
};

/** Homepage: what a visitor needs on day one (SIM, taxis, food apps, money…). */
export function UsefulInfo({ t, cityName }: { t: Translator; cityName: string }) {
  return (
    <section className="border-t-2 border-navy bg-grey py-16" aria-labelledby="useful">
      <div className={container}>
        <h2 id="useful" className="text-3xl sm:text-4xl">{t("useful.title", { city: cityName })}</h2>
        <p className="mt-2 text-lg text-navy-300">{t("useful.lead")}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USEFUL_INFO.sections.map((s) => {
            const Icon = ICONS[s.key] ?? Info;
            return (
              <li key={s.key} className="flex flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5">
                <h3 className="flex items-center gap-2 text-xl">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-yellow">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {s.title}
                </h3>
                <p className="mt-3">{s.text}</p>
                {s.links && (
                  <ul className="mt-3 flex flex-wrap gap-2">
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
                    {t("about.source")}: <a href={s.source.url} target="_blank" rel="noopener" className="underline">{s.source.label}</a>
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
