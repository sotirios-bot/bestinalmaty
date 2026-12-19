"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_DAYS,
  CONSENT_VERSION,
  consentModeSignals,
  readConsentFromCookieString,
  serialiseConsent,
} from "@/lib/analytics/consent";

export const OPEN_CONSENT_EVENT = "bia:open-consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __biaLoadGtm?: () => void;
  }
}

interface Labels {
  title: string;
  body: string;
  accept: string;
  reject: string;
  learnMore: string;
}

export function ConsentBanner({ labels, cookiesHref }: { labels: Labels; cookiesHref: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Reading the cookie after mount keeps every page statically cacheable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!readConsentFromCookieString(document.cookie)) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  function choose(analytics: boolean) {
    const value = serialiseConsent({ v: CONSENT_VERSION, analytics, at: new Date().toISOString() });
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; SameSite=Lax${secure}`;
    window.gtag?.("consent", "update", consentModeSignals(analytics));
    if (analytics) window.__biaLoadGtm?.();
    setOpen(false);
  }

  if (!open) return null;

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      aria-describedby="consent-body"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl animate-rise rounded-[var(--radius-card)] border-2 border-navy bg-white p-4 shadow-[var(--shadow-pop)] sm:inset-x-6 sm:p-6"
    >
      <h2 id="consent-title" className="text-lg sm:text-xl">{labels.title}</h2>
      <p id="consent-body" className="mt-1 text-sm text-navy-300 sm:mt-2 sm:text-base">
        {labels.body}{" "}
        <Link prefetch={false} href={cookiesHref} className="font-semibold text-navy underline underline-offset-2">
          {labels.learnMore}
        </Link>
      </p>
      {/* Equal prominence for both choices (no dark patterns). */}
      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4">
        <button
          type="button"
          onClick={() => choose(false)}
          className="min-h-12 rounded-full border-2 border-navy bg-white px-3 font-bold hover:bg-grey sm:px-6"
        >
          {labels.reject}
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="min-h-12 rounded-full border-2 border-navy bg-yellow px-3 font-bold hover:bg-yellow-600 sm:px-6"
        >
          {labels.accept}
        </button>
      </div>
    </section>
  );
}
