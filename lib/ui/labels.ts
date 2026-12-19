import type { SubscribeLabels } from "@/components/vote/SubscribeDialog";
import type { VoteLabels } from "@/components/vote/VoteButtons";
import en from "@/messages/en.json";
import type { MessageKey, Translator } from "@/lib/i18n/messages";

/** Label bundles for client islands (client components can't call t()). */
export function voteLabels(t: Translator): VoteLabels {
  return { up: t("vote.up"), down: t("vote.down"), error: t("common.error"), rateLimited: t("common.rateLimited"), securityCheck: t("vote.securityCheck") };
}

export function subscribeLabels(t: Translator): SubscribeLabels {
  const errors: Record<string, string> = {};
  for (const k of Object.keys(en.vote.errors)) errors[k] = t(`vote.errors.${k}` as MessageKey);
  return {
    title: t("vote.signinTitle"),
    body: t("vote.signinBody"),
    email: t("vote.email"),
    newsletterConsent: t("vote.newsletterConsent"),
    dataConsent: t("vote.dataConsent"),
    privacyLink: t("vote.privacyLink"),
    sendCode: t("vote.sendCode"),
    codeSent: t("vote.codeSent", { email: "{email}" }),
    code: t("vote.code"),
    verify: t("vote.verify"),
    changeEmail: t("vote.changeEmail"),
    resend: t("vote.resend"),
    notSubscribed: t("vote.notSubscribed"),
    close: t("common.close"),
    loading: t("common.loading"),
    errors,
    genericError: t("common.error"),
  };
}

/** All strings under a message group, for client forms. */
export function group(t: Translator, prefix: string, obj: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) if (typeof v === "string") out[k] = t(`${prefix}.${k}` as MessageKey);
  return out;
}

export function mapLabels(t: Translator) {
  return {
    skip: t("map.skip"),
    loading: t("map.loading"),
    noKey: t("map.noKey"),
    reset: t("map.reset"),
    places: t("map.placesUnit"),
    score: t("common.score"),
    newLabel: t("common.new"),
    open: t("map.open"),
  };
}

export function signInLabels(t: Translator) {
  const errors: Record<string, string> = {};
  for (const k of Object.keys(en.auth.errors)) errors[k] = t(`auth.errors.${k}` as MessageKey);
  return {
    email: t("auth.email"),
    sendCode: t("auth.sendCode"),
    codeSent: t("auth.codeSent", { email: "{email}" }),
    code: t("auth.code"),
    verify: t("auth.verify"),
    loading: t("common.loading"),
    errors,
    genericError: t("common.error"),
  };
}

/** Every string leaf under a message prefix, flattened with dots (for client components). */
export function bundle(t: Translator, prefix: string): Record<string, string> {
  let node: unknown = en;
  for (const p of prefix.split(".")) node = (node as Record<string, unknown>)[p];
  const out: Record<string, string> = {};
  const walk = (obj: Record<string, unknown>, path: string) => {
    for (const [k, v] of Object.entries(obj)) {
      const key = path ? `${path}.${k}` : k;
      if (typeof v === "string") out[key] = t(`${prefix}.${key}` as MessageKey);
      else walk(v as Record<string, unknown>, key);
    }
  };
  walk(node as Record<string, unknown>, "");
  return out;
}
