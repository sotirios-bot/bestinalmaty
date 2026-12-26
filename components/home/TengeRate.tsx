"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

export interface RateOption {
  code: string;
  /** The currency's name in the page's language. */
  name: string;
  /** "1 USD = 512.34 ₸" */
  rate: string;
  /** "1,000 ₸ = 1.95 USD" */
  back: string;
}

/**
 * Today's official tenge rate for the currency the visitor picks. The server
 * writes every line in the page's language, so the browser only switches
 * between them (and shows exactly what the server rendered).
 */
export function TengeRate({ options, initial, label }: { options: RateOption[]; initial: string; label: string }) {
  const id = useId();
  const [code, setCode] = useState(options.some((o) => o.code === initial) ? initial : options[0].code);
  const shown = options.find((o) => o.code === code) ?? options[0];
  return (
    <>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className="relative mt-3">
        <select
          id={id}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="min-h-11 w-full appearance-none rounded-full border border-navy/15 bg-white py-2 pl-4 pr-10 font-bold focus:border-navy focus:outline-none focus:ring-2 focus:ring-yellow"
        >
          {options.map((o) => (
            <option key={o.code} value={o.code}>{o.code} · {o.name}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
      </div>
      <p className="mt-3 text-2xl font-extrabold tabular-nums min-[380px]:text-3xl sm:text-2xl md:text-3xl" aria-live="polite">{shown.rate}</p>
      <p className="mt-1 font-semibold tabular-nums text-navy-300">{shown.back}</p>
    </>
  );
}
