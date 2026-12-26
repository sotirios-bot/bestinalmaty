import type { Translator } from "@/lib/i18n/messages";

/** The words on every guide map, in the page language. */
export function mapLabels(t: Translator) {
  return { list: t("guide.mapList"), details: t("guide.details"), directions: t("directions.label"), transit: t("guide.layerTransit"), preview: t("guide.mapPreviewNote") };
}
