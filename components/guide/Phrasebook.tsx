"use client";

import { useRef, useState } from "react";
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

/** What a card shows: the meaning, the phrase to say, its sound in Latin letters and, on the English and Chinese pages, the Kazakh too. */
function view(p: Phrase, locale: Locale) {
  if (locale === "ru") return { meaning: p.ru, say: p.kk ?? "", latin: p.kkLatin ?? "", lang: "kk-KZ", extra: null };
  return { meaning: locale === "zh" ? p.zh : p.en, say: p.ru, latin: p.ruLatin, lang: "ru-RU", extra: p.kk ? { say: p.kk, latin: p.kkLatin } : null };
}

function speak(text: string, lang: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, ""));
  u.lang = lang;
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

/** Phrases by topic, with a "listen" button (the browser's own voice) and a full-screen view to show someone. */
export function Phrasebook({ locale, labels: L }: { locale: Locale; labels: PhrasebookLabels }) {
  const [group, setGroup] = useState<PhraseGroup | "numbers">("basics");
  const [big, setBig] = useState<{ say: string; latin: string; meaning: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const kazakhOnly = locale === "ru";
  // On the Russian page the phrase to say is Kazakh, which few browsers can read aloud.
  const canListen = !kazakhOnly;
  const tabs = [...PHRASEBOOK.map((g) => ({ key: g.key, emoji: g.emoji })), { key: "numbers" as const, emoji: "🔢" }];
  const phrases = (PHRASEBOOK.find((g) => g.key === group)?.phrases ?? []).filter((p) => !kazakhOnly || p.kk);

  const open = (v: { say: string; latin: string; meaning: string }) => {
    setBig(v);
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
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {NUMBERS.map((n) => (
            <li key={n.n} className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)]">
              <p className="text-4xl font-extrabold text-coral-700">{new Intl.NumberFormat(locale).format(n.n)}</p>
              {!kazakhOnly && (
                <p className="mt-2">
                  <span className="text-xl font-extrabold">{n.ru}</span> <span className="text-navy-300">{n.ruLatin}</span>
                </p>
              )}
              <p className={kazakhOnly ? "mt-2" : "mt-1 text-sm"}>
                <span className={kazakhOnly ? "text-xl font-extrabold" : "font-bold"}>{n.kk}</span> <span className="text-navy-300">{n.kkLatin}</span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {phrases.map((p) => {
            const v = view(p, locale);
            return (
              <li key={p.ru} className="flex flex-col rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6">
                <p className="text-sm font-extrabold uppercase tracking-widest text-coral-700">{v.meaning}</p>
                <p lang={kazakhOnly ? "kk" : "ru"} className="mt-2 text-2xl font-extrabold leading-snug sm:text-3xl">{v.say}</p>
                <p className="mt-1 text-lg italic text-navy-300">{v.latin}</p>
                {v.extra && (
                  <p className="mt-3 rounded-2xl bg-cream px-3 py-2 text-sm">
                    <span className="font-bold">{L.kazakh}:</span> <span lang="kk" className="font-bold">{v.extra.say}</span> <span className="italic text-navy-300">{v.extra.latin}</span>
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {canListen && (
                    <button type="button" onClick={() => speak(v.say, v.lang)} className="inline-flex items-center gap-1.5 rounded-full bg-yellow px-3.5 py-1.5 text-sm font-bold transition hover:brightness-95">
                      <Volume2 className="h-4 w-4" aria-hidden="true" /> {L.listen}
                    </button>
                  )}
                  <button type="button" onClick={() => open({ say: v.say, latin: v.latin, meaning: v.meaning })} className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-1.5 text-sm font-bold ring-1 ring-navy/10 transition hover:bg-yellow-100">
                    <Maximize2 className="h-4 w-4" aria-hidden="true" /> {L.showBig}
                  </button>
                </div>
              </li>
            );
          })}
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
            <p className="text-lg font-bold uppercase tracking-widest text-coral-700">{big.meaning}</p>
            <p lang={kazakhOnly ? "kk" : "ru"} className="mt-6 max-w-5xl text-5xl font-extrabold leading-tight sm:text-7xl">{big.say}</p>
            <p className="mt-6 text-2xl italic">{big.latin}</p>
            <p className="mt-10 text-sm font-semibold opacity-70">{L.bigHint}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
