"use client";

import { OPEN_CONSENT_EVENT } from "./ConsentBanner";

export function CookieSettingsButton({ label, className = "text-left hover:underline" }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      {label}
    </button>
  );
}
