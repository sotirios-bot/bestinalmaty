"use client";

import { OPEN_CONSENT_EVENT } from "./ConsentBanner";

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button type="button" className="text-left hover:underline" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      {label}
    </button>
  );
}
