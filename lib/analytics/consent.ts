/**
 * The visitor's analytics choice, shared by the switch on the Privacy page and
 * the GTM loader. There is no banner: analytics are on unless the visitor turns
 * them off. Stored in a first-party, essential cookie. Bumping CONSENT_VERSION
 * resets everyone's choice.
 */
export const CONSENT_COOKIE = "bia_consent";
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_DAYS = 180;

export interface ConsentState {
  v: number;
  analytics: boolean;
  /** ISO date the choice was made. */
  at: string;
}

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (value.v !== CONSENT_VERSION || typeof value.analytics !== "boolean" || typeof value.at !== "string") return null;
    return { v: value.v, analytics: value.analytics, at: value.at };
  } catch {
    return null;
  }
}

export function serialiseConsent(state: ConsentState): string {
  return encodeURIComponent(JSON.stringify(state));
}

export function readConsentFromCookieString(cookie: string): ConsentState | null {
  const match = cookie.split(/;\s*/).find((c) => c.startsWith(CONSENT_COOKIE + "="));
  return parseConsent(match?.slice(CONSENT_COOKIE.length + 1));
}

/** Google Consent Mode v2 signals for a choice. We never use ads signals. */
export function consentModeSignals(analytics: boolean) {
  return {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
  } as const;
}
