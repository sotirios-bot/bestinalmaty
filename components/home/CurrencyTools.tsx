"use client";

import { useId, useState } from "react";

/** Numbers in the page's language: 331,000 (en), 331 000 (ru), 331,000 (zh). */
const fmt = (locale: string, n: number, digits = 0) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

const SYMBOL: Record<string, string> = { USD: "$", EUR: "€", RUB: "₽", CNY: "¥" };

/** Monthly cost of living in dollars, with the same amount in tenge. */
export function CostOfLiving({ usd, rates, perMonth, locale = "en" }: { usd: number; rates: { USD: number } | null; perMonth: string; locale?: string }) {
  return (
    <div>
      <p>
        ${fmt(locale, usd)} <span className="text-base font-semibold text-navy-300">{perMonth}</span>
      </p>
      {rates && <p className="text-base font-semibold">≈ {fmt(locale, usd * rates.USD)} ₸</p>}
    </div>
  );
}

/** Pick a currency, type an amount, see it in tenge (today's official rate). */
export function MoneyConverter({ rates, initial, labels, locale = "en" }: {
  rates: Record<string, number>;
  initial: string;
  labels: { amount: string; currency: string; rate: string };
  locale?: string;
}) {
  const id = useId();
  const codes = Object.keys(rates);
  const [code, setCode] = useState(codes.includes(initial) ? initial : codes[0]);
  const [raw, setRaw] = useState(code === "RUB" ? "1000" : code === "CNY" ? "500" : "100");
  const amount = Number(raw.replace(",", "."));
  const ok = raw.trim() !== "" && Number.isFinite(amount) && amount >= 0;
  const rate = rates[code];
  return (
    <div>
      <div role="group" aria-label={labels.currency} className="flex flex-wrap gap-1.5">
        {codes.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === code}
            onClick={() => setCode(c)}
            className={`rounded-full px-3 py-1 text-sm font-bold transition ${c === code ? "bg-navy text-white" : "bg-cream hover:bg-coral-100"}`}
          >
            {SYMBOL[c]} {c}
          </button>
        ))}
      </div>
      <label htmlFor={id} className="sr-only">{labels.amount}</label>
      <div className="mt-4 flex items-center gap-2 rounded-2xl border border-navy/15 bg-white px-4 py-2 focus-within:border-navy focus-within:ring-2 focus-within:ring-yellow">
        <span className="text-2xl font-bold text-navy-300">{SYMBOL[code]}</span>
        <input
          id={id}
          inputMode="decimal"
          value={raw}
          maxLength={12}
          onChange={(e) => setRaw(e.target.value.replace(/[^\d.,]/g, ""))}
          className="w-full min-w-0 bg-transparent text-2xl font-extrabold outline-none"
          aria-describedby={`${id}-out`}
        />
      </div>
      <p id={`${id}-out`} className="mt-3 text-3xl font-extrabold tabular-nums" aria-live="polite">
        = {ok ? fmt(locale, amount * rate) : "0"} ₸
      </p>
      <p className="mt-1 text-sm font-semibold text-navy-300">
        1 {SYMBOL[code]} = {fmt(locale, rate, 2)} ₸ · {labels.rate}
      </p>
    </div>
  );
}
