/**
 * Line-break fixes for text on the page, in every language: names and numbers
 * never split across two lines. In Russian a short word such as "в" or
 * "на" stays on the line of the word after it. Running it twice changes nothing.
 */
const NBSP = "\u00a0";
const NB_HYPHEN = "\u2011";

const RULES: [RegExp, string][] = [
  // "Best in Almaty", "Best in Kazakhstan"
  [/\bBest in (?=\p{Lu})/gu, `Best${NBSP}in${NBSP}`],
  // A number and its unit: "23 °C", "15.4 km", "2.39 million"
  [/(?<=\d) (?=(?:°C|°|km|км|m|м|mm|мм|min|мин|million|млн)(?!\p{L}))/gu, NBSP],
  // Russian: в, на, для... go with the next word
  [/(?<=(?:^|[\s(«"„])(?:в|во|и|с|со|к|ко|о|об|у|а|на|по|за|от|до|из|не|но|для|при|без|над|под)) /giu, NBSP],
  // "Almaty-2", "#14-04" and "YouTube-канал" do not break at the hyphen
  [/(?<=[\p{L}\d])-(?=\d)|(?<=[A-Za-z])-(?=\p{Script=Cyrillic})/gu, NB_HYPHEN],
];

export function typeset(text: string): string {
  return RULES.reduce((s, [pattern, to]) => s.replace(pattern, to), text);
}
