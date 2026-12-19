import type { Translator } from "@/lib/i18n/messages";
import { bundle } from "./labels";

export function messageFormLabels(t: Translator) {
  return { ...bundle(t, "forms"), privacy: t("forms.privacyLink"), loading: t("common.loading"), genericError: t("common.error") };
}
