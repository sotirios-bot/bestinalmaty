"use client";

import { useSyncExternalStore } from "react";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS, CONSENT_VERSION, consentModeSignals, readConsentFromCookieString, serialiseConsent } from "@/lib/analytics/consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __biaLoadGtm?: () => void;
  }
}

const CHANGED = "bia:analytics-changed";
const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
};
// Analytics are on unless the visitor turned them off.
const isOn = () => readConsentFromCookieString(document.cookie)?.analytics !== false;

/** Deletes Google Analytics' own cookies, set on this host or a parent domain. */
function deleteAnalyticsCookies() {
  const names = document.cookie.split(/;\s*/).map((c) => c.split("=")[0]).filter((n) => n === "_ga" || n.startsWith("_ga_"));
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => parts.slice(i).join(".")).filter((d) => d.includes("."));
  for (const name of names) {
    document.cookie = `${name}=; Path=/; Max-Age=0`;
    for (const domain of domains) document.cookie = `${name}=; Path=/; Domain=${domain}; Max-Age=0`;
  }
}

/**
 * The Privacy page's on/off switch for analytics cookies. There is no banner:
 * analytics are on until a visitor turns them off here.
 */
export function AnalyticsSwitch({ labelledBy, on, off }: { labelledBy: string; on: string; off: string }) {
  // null on the server, so the page stays static. The switch shows once the browser has read the cookie.
  const enabled = useSyncExternalStore(subscribe, isOn, () => null);

  function set(analytics: boolean) {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${serialiseConsent({ v: CONSENT_VERSION, analytics, at: new Date().toISOString() })}; Path=/; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; SameSite=Lax${secure}`;
    window.gtag?.("consent", "update", consentModeSignals(analytics));
    if (analytics) window.__biaLoadGtm?.();
    else deleteAnalyticsCookies();
    window.dispatchEvent(new Event(CHANGED));
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled === true}
      aria-labelledby={labelledBy}
      disabled={enabled === null}
      onClick={() => set(!enabled)}
      className="flex min-h-11 items-center gap-3 rounded-full font-bold disabled:invisible"
    >
      <span aria-hidden="true" className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${enabled ? "bg-navy" : "bg-navy/25"}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${enabled ? "left-7" : "left-1"}`} />
      </span>
      {enabled === false ? off : on}
    </button>
  );
}
