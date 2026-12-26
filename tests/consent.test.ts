import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import {
  CONSENT_COOKIE,
  CONSENT_VERSION,
  consentModeSignals,
  parseConsent,
  readConsentFromCookieString,
  serialiseConsent,
} from "@/lib/analytics/consent";
import { gtmBootstrapScript } from "@/lib/analytics/gtm-snippet";

describe("consent cookie", () => {
  it("round-trips and rejects stale or malformed values", () => {
    const state = { v: CONSENT_VERSION, analytics: true, at: "2026-12-19T00:00:00.000Z" };
    expect(parseConsent(serialiseConsent(state))).toEqual(state);
    expect(parseConsent(serialiseConsent({ ...state, v: CONSENT_VERSION - 1 }))).toBeNull();
    expect(parseConsent("not-json")).toBeNull();
    expect(parseConsent(undefined)).toBeNull();
    expect(readConsentFromCookieString(`a=1; ${CONSENT_COOKIE}=${serialiseConsent(state)}; b=2`)).toEqual(state);
  });

  it("never grants advertising signals", () => {
    for (const analytics of [true, false]) {
      const s = consentModeSignals(analytics);
      expect(s.ad_storage).toBe("denied");
      expect(s.ad_user_data).toBe("denied");
      expect(s.ad_personalization).toBe("denied");
      expect(s.analytics_storage).toBe(analytics ? "granted" : "denied");
    }
  });
});

/** Runs the inline <head> script against a fake browser. */
function runBootstrap(gtmId: string | null, cookie: string) {
  const appended: { src: string }[] = [];
  const window: Record<string, unknown> = {};
  const document = {
    cookie,
    head: { appendChild: (el: { src: string }) => appended.push(el) },
    createElement: () => ({ src: "", async: false }),
  };
  window.document = document;
  runInNewContext(gtmBootstrapScript(gtmId).replace(/^\(function\(\)\{/, "(function(){var window=this.window;"), {
    window,
    document,
    Date,
    JSON,
    encodeURIComponent,
    decodeURIComponent,
  });
  const dataLayer = window.dataLayer as unknown[][];
  return { appended, dataLayer, window };
}

describe("GTM bootstrap (Consent Mode v2, no banner)", () => {
  const on = `${CONSENT_COOKIE}=${serialiseConsent({ v: CONSENT_VERSION, analytics: true, at: "x" })}`;
  const off = `${CONSENT_COOKIE}=${serialiseConsent({ v: CONSENT_VERSION, analytics: false, at: "x" })}`;
  const defaults = (dataLayer: unknown[][]) => Array.from(dataLayer[0] as ArrayLike<unknown>);

  it("sets the consent defaults first: analytics on, advertising always denied", () => {
    const first = defaults(runBootstrap("GTM-TEST", "").dataLayer);
    expect(first[0]).toBe("consent");
    expect(first[1]).toBe("default");
    expect(first[2]).toMatchObject({ analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  });

  it("loads GTM once on every page, with no choice made or analytics on", () => {
    for (const cookie of ["", on]) {
      const { appended, window } = runBootstrap("GTM-TEST", cookie);
      expect(appended).toHaveLength(1);
      expect(appended[0].src).toBe("https://www.googletagmanager.com/gtm.js?id=GTM-TEST");
      (window.__biaLoadGtm as () => void)();
      expect(appended).toHaveLength(1);
    }
  });

  it("loads nothing for a visitor who turned analytics off", () => {
    const { appended, dataLayer } = runBootstrap("GTM-TEST", off);
    expect(appended).toHaveLength(0);
    expect(defaults(dataLayer)[2]).toMatchObject({ analytics_storage: "denied" });
  });

  it("does nothing when no GTM ID is configured", () => {
    expect(runBootstrap(null, "").appended).toHaveLength(0);
  });
});
