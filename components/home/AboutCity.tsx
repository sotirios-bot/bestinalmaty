import { Banknote, CalendarDays, Clock, CloudSun, DollarSign, Euro, Phone, Ruler, Users } from "lucide-react";
import { container } from "@/components/ui/styles";
import { CITY_FACTS } from "@/content";
import { tengeRates } from "@/lib/data/rates";
import { weather, weatherKind } from "@/lib/data/weather";
import type { MessageKey, Translator } from "@/lib/i18n/messages";
import { LocalTime } from "./LocalTime";

function Tile({ icon, label, children, note }: { icon: React.ReactNode; label: string; children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-[var(--radius-card)] border-2 border-navy bg-white p-5">
      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
        {icon}
        {label}
      </p>
      <div className="mt-2 text-3xl font-extrabold">{children}</div>
      {note && <p className="mt-auto pt-2 text-sm text-navy-300">{note}</p>}
    </div>
  );
}

const Src = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="underline">{children}</a>
);

/** Homepage card above the footer: nine quick facts and a short history. */
export async function AboutCity({ t, cityName, lat, lng, timeZone, locale }: { t: Translator; cityName: string; lat: number; lng: number; timeZone: string; locale: string }) {
  const f = CITY_FACTS;
  const [w, rates] = await Promise.all([weather(lat, lng, timeZone), tengeRates()]);
  const sky = (symbol: string) => {
    const k = weatherKind(symbol);
    return k ? t(`about.sky.${k}` as MessageKey) : "";
  };
  const deg = (c: number) => `${c > 0 ? "+" : ""}${c}°`;
  const num = (n: number, digits: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const dayName = (iso: string) => new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
  const unavailable = <span className="text-lg font-semibold text-navy-300">{t("about.unavailable")}</span>;
  const met = <Src href="https://www.met.no/en">{t("about.weatherCredit")}</Src>;
  const nbk = <Src href="https://nationalbank.kz/en">{t("about.ratesCredit")}</Src>;
  const ico = "h-4 w-4";

  return (
    <section className="border-t-2 border-navy bg-yellow py-16" aria-labelledby="about-city">
      <div className={container}>
        <h2 id="about-city" className="text-3xl sm:text-4xl">{t("about.cardTitle", { city: cityName })}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Tile icon={<Users className={ico} aria-hidden="true" />} label={t("about.population")} note={<>{t("about.populationAsOf", { date: f.population.asOf })} · <Src href={f.population.source}>stat.gov.kz</Src></>}>
            {f.population.value}
          </Tile>
          <Tile icon={<CloudSun className={ico} aria-hidden="true" />} label={t("about.weather")} note={w ? <>{sky(w.now.symbol)}{sky(w.now.symbol) ? " · " : ""}{met}</> : met}>
            {w ? `${deg(w.now.tempC)}C` : unavailable}
          </Tile>
          <Tile icon={<CalendarDays className={ico} aria-hidden="true" />} label={t("about.forecast")} note={met}>
            {w && w.days.length ? (
              <ul className="space-y-1 text-base font-semibold">
                {w.days.map((d) => (
                  <li key={d.date} className="flex justify-between gap-3">
                    <span className="w-12">{dayName(d.date)}</span>
                    <span className="flex-1 truncate font-normal">{sky(d.symbol)}</span>
                    <span className="tabular-nums">{deg(d.maxC)} / {deg(d.minC)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              unavailable
            )}
          </Tile>
          <Tile icon={<Banknote className={ico} aria-hidden="true" />} label={t("about.costOfLiving")} note={<>{f.costOfLiving.note} · <Src href={f.costOfLiving.source}>{t("about.source")}</Src></>}>
            {f.costOfLiving.value} <span className="text-lg font-semibold">{t("about.perMonth")}</span>
          </Tile>
          <Tile icon={<DollarSign className={ico} aria-hidden="true" />} label={t("about.usd")} note={rates ? <>{t("about.ratesDate", { date: rates.date })} · {nbk}</> : nbk}>
            {rates ? (
              <>
                1 $ = {num(rates.USD, 2)} ₸
                <span className="block text-base font-semibold">1,000 ₸ = {num(1000 / rates.USD, 2)} $</span>
              </>
            ) : (
              unavailable
            )}
          </Tile>
          <Tile icon={<Euro className={ico} aria-hidden="true" />} label={t("about.eur")} note={rates ? <>{t("about.ratesDate", { date: rates.date })} · {nbk}</> : nbk}>
            {rates ? (
              <>
                1 € = {num(rates.EUR, 2)} ₸
                <span className="block text-base font-semibold">1,000 ₸ = {num(1000 / rates.EUR, 2)} €</span>
              </>
            ) : (
              unavailable
            )}
          </Tile>
          <Tile icon={<Ruler className={ico} aria-hidden="true" />} label={t("about.size")} note={<Src href={f.area.source}>gov.kz</Src>}>
            {f.area.value}
          </Tile>
          <Tile icon={<Clock className={ico} aria-hidden="true" />} label={t("about.localTime")} note={t("about.timeZone")}>
            <LocalTime timeZone={timeZone} locale={locale} />
          </Tile>
          <Tile icon={<Phone className={ico} aria-hidden="true" />} label={t("about.emergency")} note={t("about.emergencyNote")}>
            <a href="tel:112" className="hover:underline">112</a>
          </Tile>
        </div>

        <div className="mt-6 rounded-[var(--radius-card)] border-2 border-navy bg-white p-6 sm:p-8">
          <h3 className="text-2xl">{t("about.historyTitle", { city: cityName })}</h3>
          <div className="mt-4 grid gap-6 lg:grid-cols-3">
            {f.history.map((p) => (
              <div key={p.title}>
                <h4 className="text-lg font-extrabold">{p.title}</h4>
                <p className="mt-2 text-lg leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
