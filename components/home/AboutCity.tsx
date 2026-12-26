import { Section } from "@/components/ui/Section";
import type { Locale } from "@/config/cities/schema";
import { cityFacts } from "@/content";
import { tengeRates } from "@/lib/data/rates";
import { weather, weatherKind } from "@/lib/data/weather";
import type { MessageKey, Translator } from "@/lib/i18n/messages";
import { CostOfLiving, MoneyConverter } from "./CurrencyTools";
import { LocalTime } from "./LocalTime";

const SKY_EMOJI: Record<string, string> = { thunder: "⛈️", sleet: "🌨️", snow: "❄️", rain: "🌧️", fog: "🌫️", clear: "☀️", fair: "🌤️", partlycloudy: "⛅", cloudy: "☁️" };
/** The currency a visitor most likely carries, by page language. */
const HOME_CURRENCY: Record<string, string> = { en: "USD", ru: "RUB", zh: "CNY" };

function Fact({ emoji, label, children, note, tone }: { emoji: string; label: string; children: React.ReactNode; note?: React.ReactNode; tone: string }) {
  return (
    <li className={`flex flex-col rounded-[var(--radius-card)] p-5 ${tone}`}>
      <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest">
        <span aria-hidden="true" className="text-xl">{emoji}</span>
        {label}
      </p>
      <div className="mt-2 text-3xl font-extrabold">{children}</div>
      {note && <p className="mt-auto pt-2 text-sm text-navy-300">{note}</p>}
    </li>
  );
}

/** Homepage: live time, weather and money in the city, plus a few quick facts. */
export async function AboutCity({ t, cityName, lat, lng, timeZone, locale }: { t: Translator; cityName: string; lat: number; lng: number; timeZone: string; locale: Locale }) {
  const f = cityFacts(locale);
  const [w, rates] = await Promise.all([weather(lat, lng, timeZone), tengeRates()]);
  const sky = (symbol: string) => {
    const k = weatherKind(symbol);
    return k ? { label: t(`about.sky.${k}` as MessageKey), emoji: SKY_EMOJI[k] } : null;
  };
  const deg = (c: number) => `${c > 0 ? "+" : ""}${c}°`;
  const dayName = (iso: string) => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
  const now = w ? sky(w.now.symbol) : null;
  const money = rates ? Object.fromEntries((["USD", "EUR", "RUB", "CNY"] as const).flatMap((c) => (rates[c] ? [[c, rates[c]!]] : []))) : null;

  return (
    <Section id="about-city" tone="sand" emoji="🏙️" eyebrow={t("about.eyebrow")} title={t("about.cardTitle", { city: cityName })} lead={t("about.cardLead")}>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-yellow via-yellow-100 to-coral-100 p-6 shadow-[var(--shadow-soft)] sm:p-8 lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-widest">🕐 {t("about.localTime")}</p>
              <p className="mt-1 text-6xl font-extrabold tabular-nums sm:text-7xl"><LocalTime timeZone={timeZone} locale={locale} /></p>
              <p className="mt-1 font-semibold">{t("about.timeZone")}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm font-extrabold uppercase tracking-widest">{t("about.weather")}</p>
              {w ? (
                <>
                  <p className="mt-1 text-6xl font-extrabold sm:text-7xl">
                    {now && <span aria-hidden="true" className="mr-2 text-5xl">{now.emoji}</span>}
                    {deg(w.now.tempC)}
                  </p>
                  {now && <p className="mt-1 font-semibold">{now.label}</p>}
                </>
              ) : (
                <p className="mt-2 font-semibold text-navy-300">{t("about.unavailable")}</p>
              )}
            </div>
          </div>
          {w && w.days.length > 0 && (
            <ul className="mt-8 grid grid-cols-3 gap-3" aria-label={t("about.forecast")}>
              {w.days.map((d) => {
                const s = sky(d.symbol);
                return (
                  <li key={d.date} className="rounded-2xl bg-white/70 p-3 text-center backdrop-blur">
                    <p className="text-sm font-bold capitalize">{dayName(d.date)}</p>
                    <p className="mt-1 text-3xl" aria-hidden="true">{s?.emoji ?? "🌡️"}</p>
                    {s && <p className="sr-only">{s.label}</p>}
                    <p className="mt-1 font-extrabold tabular-nums">{deg(d.maxC)} <span className="font-semibold text-navy-300">{deg(d.minC)}</span></p>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-xs text-navy-300">{t("about.weatherCredit")}</p>
        </div>

        <div className="rounded-[2rem] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8 lg:col-span-2">
          <p className="text-sm font-extrabold uppercase tracking-widest">💱 {t("about.moneyTitle")}</p>
          <p className="mt-1 text-navy-300">{t("about.moneyLead")}</p>
          <div className="mt-4">
            {money ? (
              <MoneyConverter
                rates={money}
                initial={HOME_CURRENCY[locale] ?? "USD"}
                locale={locale}
                labels={{ amount: t("about.amount"), currency: t("about.currency"), rate: t("about.ratesDate", { date: rates!.date }) }}
              />
            ) : (
              <p className="font-semibold text-navy-300">{t("about.unavailable")}</p>
            )}
          </div>
        </div>
      </div>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Fact emoji="👥" label={t("about.population")} note={t("about.populationAsOf", { date: f.population.asOf })} tone="bg-white border border-line">
          {f.population.value}
        </Fact>
        <Fact emoji="🗣️" label={t("about.languages")} note={f.languages.note} tone="bg-coral-50">
          <span className="text-2xl">{f.languages.value}</span>
        </Fact>
        <Fact emoji="💵" label={t("about.costOfLiving")} note={f.costOfLiving.note} tone="bg-yellow-100">
          <CostOfLiving usd={f.costOfLiving.usd} rates={rates} perMonth={t("about.perMonth")} locale={locale} />
        </Fact>
        <Fact emoji="🚨" label={t("about.emergency")} note={t("about.emergencyNote")} tone="bg-navy-50">
          <a href="tel:112" className="hover:underline">112</a>
        </Fact>
      </ul>
    </Section>
  );
}
