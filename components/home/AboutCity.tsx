import { Section } from "@/components/ui/Section";
import type { Locale } from "@/config/cities/schema";
import { cityFacts } from "@/content";
import { CURRENCIES, tengeRates } from "@/lib/data/rates";
import { weather, weatherKind } from "@/lib/data/weather";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import type { MessageKey, Translator } from "@/lib/i18n/messages";
import { LocalTime } from "./LocalTime";
import { TengeRate, type RateOption } from "./TengeRate";

/** The currency each language's visitors most likely carry. */
const HOME_CURRENCY: Partial<Record<Locale, string>> = { en: "USD", ru: "RUB", zh: "CNY" };

const SKY_EMOJI: Record<string, string> = { thunder: "⛈️", sleet: "🌨️", snow: "❄️", rain: "🌧️", fog: "🌫️", clear: "☀️", fair: "🌤️", partlycloudy: "⛅", cloudy: "☁️" };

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

/** Homepage: live time and weather in the city, its population and today's tenge rate. */
export async function AboutCity({ t, cityName, lat, lng, timeZone, locale }: { t: Translator; cityName: string; lat: number; lng: number; timeZone: string; locale: Locale }) {
  const f = cityFacts(locale);
  const [w, r] = await Promise.all([weather(lat, lng, timeZone), tengeRates()]);
  const sky = (symbol: string) => {
    const k = weatherKind(symbol);
    return k ? { label: t(`about.sky.${k}` as MessageKey), emoji: SKY_EMOJI[k] } : null;
  };
  const deg = (c: number) => `${c > 0 ? "+" : ""}${c}°`;
  const dayName = (iso: string) => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
  const now = w ? sky(w.now.symbol) : null;
  // Every line of the rate tile, written here in the page's language. Small currencies read better per 100.
  // No-break spaces keep "1 USD" and "590.10 ₸" whole when a line wraps on a narrow phone.
  const tag = LANGUAGE_TAG[locale];
  const money = (n: number, digits: number) => new Intl.NumberFormat(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const currencyName = new Intl.DisplayNames([tag], { type: "currency" });
  const options: RateOption[] = r
    ? CURRENCIES.filter((c) => r.rates[c]).map((code) => {
        const rate = r.rates[code];
        const units = rate < 1 ? 100 : 1;
        return { code, name: currencyName.of(code) ?? code, rate: `${units}\u00a0${code} = ${money(rate * units, 2)}\u00a0₸`, back: `${money(1000, 0)}\u00a0₸ = ${money(1000 / rate, 2)}\u00a0${code}` };
      })
    : [];
  const rateDay = r?.date ? new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${r.date}T12:00:00Z`)) : null;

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

        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
          <Fact emoji="👥" label={t("about.population")} note={t("about.populationAsOf", { date: f.population.asOf })} tone="bg-white border border-line">
            {f.population.value}
          </Fact>
          <li className="flex flex-col rounded-[var(--radius-card)] bg-yellow-100 p-5">
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest">
              <span aria-hidden="true" className="text-xl">💱</span>
              {t("about.exchangeRate")}
            </p>
            {options.length > 0 ? (
              <TengeRate options={options} initial={HOME_CURRENCY[locale] ?? "USD"} label={t("about.currency")} />
            ) : (
              <p className="mt-2 font-semibold text-navy-300">{t("about.unavailable")}</p>
            )}
            {options.length > 0 && (
              <p className="mt-auto pt-3 text-sm text-navy-300">
                {/* The page re-reads the bank's feed every hour (lib/data/rates.ts). */}
                <span className="block font-bold text-navy">{t("about.rateUpdated")}</span>
                {rateDay ? t("about.rateSource", { date: rateDay }) : t("about.rateSourceNoDate")}
              </p>
            )}
          </li>
        </ul>
      </div>
    </Section>
  );
}
