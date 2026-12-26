"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { ExternalLink } from "lucide-react";
import { Emphasis } from "@/components/ui/Emphasis";
import { field } from "@/components/ui/styles";
import { VISA_LINKS, VISA_RULES, type VisaNote, type VisaRegime } from "@/content/almaty/visas";

export interface VisaLabels {
  passport: string;
  choose: string;
  popular: string;
  result: Record<VisaRegime | "unknown", { title: string; body: string }>;
  days: string;
  notes: Record<VisaNote, string>;
  qazetaTitle: string;
  qazetaBody: string;
  qazetaExempt: string;
  qazetaCta: string;
  evisaCta: string;
  tableCta: string;
  share: string;
  copied: string;
}

const TONE: Record<VisaRegime | "unknown", { emoji: string; box: string }> = {
  free: { emoji: "✅", box: "bg-[#e3f5e1] ring-[#2e7d32]/30" },
  evisa: { emoji: "📝", box: "bg-yellow-100 ring-yellow-600/40" },
  arrival: { emoji: "🛬", box: "bg-coral-100 ring-coral/50" },
  visa: { emoji: "🏛️", box: "bg-coral-100 ring-coral/50" },
  unknown: { emoji: "❓", box: "bg-navy-50 ring-navy/20" },
};

/** "🇺🇸" from "US" (Windows shows the two letters instead). */
const flag = (code: string) => String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));

// The passport is kept in the address (?p=US), so a result can be shared.
const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};
const fromUrl = () => new URLSearchParams(window.location.search).get("p")?.toUpperCase() ?? "";

/** Pick a passport, see if you need a visa for Kazakhstan. The rules are in content/almaty/visas.ts. */
export function VisaChecker({ countries, popular, labels: L }: { countries: { code: string; name: string }[]; popular: string[]; labels: VisaLabels }) {
  const id = useId();
  const urlCode = useSyncExternalStore(subscribe, fromUrl, () => "");
  const [picked, setPicked] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const known = new Set(countries.map((c) => c.code));
  const code = [picked, urlCode].find((c) => c !== null && known.has(c)) ?? "";
  const country = countries.find((c) => c.code === code);
  const rule = code ? VISA_RULES[code] : undefined;
  const regime: VisaRegime | "unknown" = rule?.r ?? "unknown";

  const choose = (c: string) => {
    setPicked(c);
    setCopied(false);
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("p", c);
    else url.searchParams.delete("p");
    window.history.replaceState(null, "", url);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      /* The address bar has the link too. */
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-[2rem] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <label htmlFor={`${id}-passport`} className="text-xl font-extrabold">🛂 {L.passport}</label>
        <select id={`${id}-passport`} value={code} onChange={(e) => choose(e.target.value)} className={`${field} mt-3 text-lg`}>
          <option value="">{L.choose}</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>
        <p className="mt-6 text-sm font-extrabold uppercase tracking-widest text-coral-700">{L.popular}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {popular.flatMap((p) => {
            const c = countries.find((x) => x.code === p);
            return c
              ? [
                  <li key={p}>
                    <button type="button" onClick={() => choose(p)} aria-pressed={code === p} className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-bold ring-1 transition ${code === p ? "bg-navy text-white ring-navy" : "bg-cream ring-navy/15 hover:bg-yellow"}`}>
                      <span aria-hidden="true">{flag(p)}</span> {c.name}
                    </button>
                  </li>,
                ]
              : [];
          })}
        </ul>
      </div>

      <div aria-live="polite">
        {country ? (
          <div className={`rounded-[2rem] p-6 ring-2 sm:p-8 ${TONE[regime].box}`}>
            <p className="text-lg font-bold">
              <span aria-hidden="true" className="mr-2">{flag(country.code)}</span>
              {country.name}
            </p>
            <h3 className="mt-3 flex items-start gap-3 text-3xl">
              <span aria-hidden="true">{TONE[regime].emoji}</span>
              <span>{L.result[regime].title}</span>
            </h3>
            {rule?.days && <p className="mt-3 text-2xl font-extrabold">{L.days.replace("{days}", String(rule.days))}</p>}
            <p className="mt-3 text-lg"><Emphasis text={L.result[regime].body} /></p>
            {rule?.note && <p className="mt-3 rounded-2xl bg-white/70 p-4 font-semibold"><Emphasis text={L.notes[rule.note]} /></p>}

            {regime === "free" && (
              <div className="mt-5 rounded-2xl bg-white p-5">
                <p className="text-lg font-extrabold">🆕 {L.qazetaTitle}</p>
                <p className="mt-2"><Emphasis text={L.qazetaBody} /></p>
                <p className="mt-2 text-sm text-navy-300">{L.qazetaExempt}</p>
                <a href={VISA_LINKS.qazeta} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 font-bold text-white transition hover:bg-navy-700">
                  {L.qazetaCta} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
            {regime === "evisa" && (
              <a href={VISA_LINKS.evisa} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 font-bold text-white transition hover:bg-navy-700">
                {L.evisaCta} <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
              <a href={VISA_LINKS.table} target="_blank" rel="noopener" className="inline-flex items-center gap-1 underline underline-offset-4 hover:no-underline">
                {L.tableCta} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button type="button" onClick={share} className="underline underline-offset-4 hover:no-underline">
                {copied ? L.copied : L.share}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-navy/20 p-8 text-center">
            <p className="text-6xl" aria-hidden="true">🌍</p>
            <p className="mt-4 max-w-sm text-lg font-semibold text-navy-300">{L.choose}</p>
          </div>
        )}
      </div>
    </div>
  );
}
