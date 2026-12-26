"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Maximize2, Volume2, X } from "lucide-react";
import type { Locale } from "@/config/cities/schema";
import { NUMBERS, PHRASEBOOK, type Phrase, type PhraseGroup } from "@/content/almaty/phrases";

export interface PhrasebookLabels {
  topics: string;
  groups: Record<PhraseGroup | "numbers", string>;
  russian: string;
  kazakh: string;
  listen: string;
  showBig: string;
  close: string;
  bigHint: string;
}

function speak(text: string, lang: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, ""));
  u.lang = lang;
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

// The languages the browser can read aloud, e.g. "ru-ru,en-us". Most have Russian; few have Kazakh.
const subscribeVoices = (onChange: () => void) => {
  if (!("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
};
const voiceLangs = () => ("speechSynthesis" in window ? window.speechSynthesis.getVoices().map((v) => v.lang.toLowerCase()).join(",") : "");

/** One language of a phrase: its name, the phrase, its sound in Latin letters and, when the browser has the voice, a listen button. */
function Line({ lang, label, say, latin, big = false, onListen, listenLabel }: {
  lang: "kk" | "ru";
  label: string;
  say: string;
  latin?: string;
  big?: boolean;
  onListen?: () => void;
  listenLabel: string;
}) {
  return (
    <div className={big ? "mt-2" : "mt-4 border-t-2 border-dashed border-navy/10 pt-3"}>
      <p className="text-xs font-extrabold uppercase tracking-widest text-navy-300">{label}</p>
      <p lang={lang} className={big ? "mt-1 text-2xl font-extrabold leading-snug sm:text-3xl" : "mt-1 text-xl font-bold leading-snug"}>{say}</p>
      {latin && <p className={`italic text-navy-300 ${big ? "text-lg" : ""}`}>{latin}</p>}
      {onListen && (
        <button type="button" onClick={onListen} aria-label={`${listenLabel} (${label}): ${say}`} className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-yellow px-3.5 py-1.5 text-sm font-bold transition hover:brightness-95">
          <Volume2 className="h-4 w-4" aria-hidden="true" /> {listenLabel}
        </button>
      )}
    </div>
  );
}

/** Phrases by topic, Kazakh first and Russian second, with "listen" buttons (the browser's own voice) and a full-screen view to show someone. */
export function Phrasebook({ locale, labels: L }: { locale: Locale; labels: PhrasebookLabels }) {
  const [group, setGroup] = useState<PhraseGroup | "numbers">("basics");
  const [big, setBig] = useState<Phrase | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const voices = useSyncExternalStore(subscribeVoices, voiceLangs, () => "");
  // Russian keeps its button when the browser lists no voices; Kazakh needs a Kazakh voice.
  const canSpeak = (lang: string) => (voices ? voices.split(",").some((l) => l.startsWith(lang)) : lang === "ru");
  // On the Russian page the Russian line is the meaning: no Latin spelling or listen button for it.
  const ruPage = locale === "ru";
  const meaning = (p: Phrase) => (ruPage ? null : locale === "zh" ? p.zh : p.en);
  const tabs = [...PHRASEBOOK.map((g) => ({ key: g.key, emoji: g.emoji })), { key: "numbers" as const, emoji: "🔢" }];
  const phrases = PHRASEBOOK.find((g) => g.key === group)?.phrases ?? [];

  const open = (p: Phrase) => {
    setBig(p);
    dialog.current?.showModal();
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={L.topics}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setGroup(tab.key)}
            aria-pressed={group === tab.key}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-lg font-bold transition ${group === tab.key ? "bg-navy text-white" : "bg-white shadow-sm hover:bg-yellow"}`}
          >
            <span aria-hidden="true">{tab.emoji}</span> {L.groups[tab.key]}
          </button>
        ))}
      </div>

      {group === "numbers" ? (
        <>
          <p className="mt-8 text-sm font-extrabold uppercase tracking-widest text-navy-300">
            {L.kazakh} · {L.russian}
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {NUMBERS.map((n) => (
              <li key={n.n} className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)]">
                <p className="text-4xl font-extrabold text-coral-700">{new Intl.NumberFormat(locale).format(n.n)}</p>
                <p className="mt-2">
                  <span lang="kk" className="text-xl font-extrabold">{n.kk}</span> <span className="text-navy-300">{n.kkLatin}</span>
                </p>
                <p className="mt-1 text-sm">
                  <span lang="ru" className="font-bold">{n.ru}</span>
                  {!ruPage && <span className="text-navy-300"> {n.ruLatin}</span>}
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {phrases.map((p) => (
            <li key={p.kk} className="flex flex-col rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6">
              {meaning(p) && <p className="text-sm font-extrabold uppercase tracking-widest text-coral-700">{meaning(p)}</p>}
              <Line lang="kk" label={L.kazakh} say={p.kk} latin={p.kkLatin} big onListen={canSpeak("kk") ? () => speak(p.kk, "kk-KZ") : undefined} listenLabel={L.listen} />
              <Line lang="ru" label={L.russian} say={p.ru} latin={ruPage ? undefined : p.ruLatin} onListen={!ruPage && canSpeak("ru") ? () => speak(p.ru, "ru-RU") : undefined} listenLabel={L.listen} />
              <div className="mt-auto pt-4">
                <button type="button" onClick={() => open(p)} className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-1.5 text-sm font-bold ring-1 ring-navy/10 transition hover:bg-yellow-100">
                  <Maximize2 className="h-4 w-4" aria-hidden="true" /> {L.showBig}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        onClose={() => setBig(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-0 h-full max-h-none w-full max-w-none bg-yellow p-0 text-navy backdrop:bg-navy/60"
      >
        {big && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <button type="button" onClick={() => dialog.current?.close()} className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold shadow">
              <X className="h-5 w-5" aria-hidden="true" /> {L.close}
            </button>
            {meaning(big) && <p className="text-lg font-bold uppercase tracking-widest text-coral-700">{meaning(big)}</p>}
            <p lang="kk" className="mt-6 max-w-5xl text-5xl font-extrabold leading-tight sm:text-7xl">{big.kk}</p>
            <p className="mt-3 text-2xl italic">{big.kkLatin}</p>
            <p lang="ru" className="mt-10 max-w-5xl text-3xl font-extrabold leading-tight sm:text-5xl">{big.ru}</p>
            {!ruPage && <p className="mt-2 text-xl italic">{big.ruLatin}</p>}
            <p className="mt-10 text-sm font-semibold opacity-70">{L.bigHint}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
