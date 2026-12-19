import { CloudSun, Ruler, Users } from "lucide-react";
import { Emphasis } from "@/components/ui/Emphasis";
import { container } from "@/components/ui/styles";
import { CITY_FACTS } from "@/content";
import { weatherKind, weatherNow } from "@/lib/data/weather";
import type { MessageKey, Translator } from "@/lib/i18n/messages";

function Fact({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note?: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border-2 border-navy bg-white p-5">
      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
        {icon}
        {label}
      </p>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
      {note && <p className="mt-1 text-sm text-navy-300">{note}</p>}
    </div>
  );
}

/** Homepage card above the footer: population, size, weather now and a short history. */
export async function AboutCity({ t, cityName, lat, lng }: { t: Translator; cityName: string; lat: number; lng: number }) {
  const f = CITY_FACTS;
  const weather = await weatherNow(lat, lng);
  const kind = weather ? weatherKind(weather.symbol) : null;
  return (
    <section className="border-t-2 border-navy bg-yellow py-16" aria-labelledby="about-city">
      <div className={container}>
        <h2 id="about-city" className="text-3xl sm:text-4xl">{t("about.cardTitle", { city: cityName })}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Fact icon={<Users className="h-4 w-4" aria-hidden="true" />} label={t("about.population")} value={f.population.value} note={t("about.populationAsOf", { date: f.population.asOf })} />
          <Fact icon={<Ruler className="h-4 w-4" aria-hidden="true" />} label={t("about.size")} value={f.area.value} />
          {weather && (
            <Fact
              icon={<CloudSun className="h-4 w-4" aria-hidden="true" />}
              label={t("about.weather")}
              value={`${weather.tempC > 0 ? "+" : ""}${weather.tempC}°C`}
              note={
                <>
                  {kind ? `${t(`about.sky.${kind}` as MessageKey)} · ` : ""}
                  <a href="https://www.met.no/en" target="_blank" rel="noopener" className="underline">{t("about.weatherCredit")}</a>
                </>
              }
            />
          )}
        </div>
        <div className="mt-6 rounded-[var(--radius-card)] border-2 border-navy bg-white p-6">
          <h3 className="text-xl">{t("about.historyTitle")}</h3>
          <div className="mt-3 space-y-3 text-lg leading-relaxed">
            {f.history.map((p, i) => (
              <p key={i}><Emphasis text={p} /></p>
            ))}
          </div>
          <p className="mt-4 text-xs text-navy-300">
            {t("about.sources")}: <a href={f.population.source} target="_blank" rel="noopener" className="underline">stat.gov.kz</a>,{" "}
            <a href={f.area.source} target="_blank" rel="noopener" className="underline">gov.kz</a>
          </p>
        </div>
      </div>
    </section>
  );
}
