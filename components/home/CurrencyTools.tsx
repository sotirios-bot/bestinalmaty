"use client";

import { useId, useState } from "react";

/** Numbers in the page's language: 331,000 (en), 331 000 (ru), 331,000 (zh). */
const fmt = (locale: string, n: number, digits = 0) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/** Monthly cost of living in dollars, with a switch to euros (today's National Bank rates). */
export function CostOfLiving({ usd, rates, labels, locale = "en" }: { usd: number; rates: { USD: number; EUR: number } | null; labels: { perMonth: string; toggle: string }; locale?: string }) {
  const [cur, setCur] = useState<"USD" | "EUR">("USD");
  const eur = rates ? (usd * rates.USD) / rates.EUR : null;
  const kzt = rates ? usd * rates.USD : null;
  const btn = (on: boolean) => `rounded-full px-3 py-0.5 text-sm font-bold ${on ? "bg-navy text-white" : "hover:bg-grey"}`;
  return (
    <div>
      <p>
        {cur === "USD" || eur == null ? `$${fmt(locale, usd)}` : `€${fmt(locale, eur)}`} <span className="text-lg font-semibold">{labels.perMonth}</span>
      </p>
      {kzt != null && <p className="text-base font-semibold">≈ {fmt(locale, kzt)} ₸</p>}
      {eur != null && (
        <div role="group" aria-label={labels.toggle} className="mt-2 inline-flex rounded-full border-2 border-navy p-0.5">
          <button type="button" aria-pressed={cur === "USD"} className={btn(cur === "USD")} onClick={() => setCur("USD")}>USD</button>
          <button type="button" aria-pressed={cur === "EUR"} className={btn(cur === "EUR")} onClick={() => setCur("EUR")}>EUR</button>
        </div>
      )}
    </div>
  );
}

/** Type an amount in dollars or euros, see it in tenge. */
export function Converter({ symbol, code, rate, label, locale = "en" }: { symbol: string; code: string; rate: number; label: string; locale?: string }) {
  const id = useId();
  const [raw, setRaw] = useState("100");
  const amount = Number(raw.replace(",", "."));
  const ok = raw.trim() !== "" && Number.isFinite(amount) && amount >= 0;
  return (
    <div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className="flex items-center gap-2">
        <span className="text-2xl">{symbol}</span>
        <input
          id={id}
          inputMode="decimal"
          value={raw}
          maxLength={12}
          onChange={(e) => setRaw(e.target.value.replace(/[^\d.,]/g, ""))}
          className="w-full min-w-0 rounded-xl border-2 border-navy px-3 py-1 text-2xl font-extrabold"
          aria-describedby={`${id}-out`}
        />
        <span className="text-base font-semibold">{code}</span>
      </div>
      <p id={`${id}-out`} className="mt-2" aria-live="polite">
        = {ok ? fmt(locale, amount * rate) : "—"} ₸
      </p>
      <p className="text-base font-semibold">1 {symbol} = {fmt(locale, rate, 2)} ₸</p>
    </div>
  );
}
