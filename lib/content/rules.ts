/**
 * Listing content policy (brief section 6): no alcohol promotion, no massage
 * or adult services, hospitality/travel/tourism only. Applied to every text
 * field on sign-up, claim and edit; anything flagged goes to manual review
 * with the reasons shown to the admin. EN + RU (and common transliterations).
 */

export type RuleKind = "alcohol" | "adult_massage" | "off_topic";

interface Rule {
  kind: RuleKind;
  pattern: RegExp;
}

// Word stems; \b doesn't work for Cyrillic in JS, so use explicit boundaries.
const B = "(?:^|[^\\p{L}\\p{N}])";
const E = "(?=$|[^\\p{L}\\p{N}])";
const w = (stems: string[]) => new RegExp(`${B}(?:${stems.join("|")})`, "iu");
const exact = (words: string[]) => new RegExp(`${B}(?:${words.join("|")})${E}`, "iu");

const RULES: Rule[] = [
  {
    kind: "alcohol",
    pattern: w([
      "alcohol", "beer", "wine", "vodka", "whisk(?:e)?y", "cognac", "brandy", "tequila", "rum ", "gin ", "liquor",
      "cocktail", "happy hour", "shots? bar", "draught", "craft beer", "pub crawl", "champagne", "prosecco", "sake ",
      "алкогол", "пив", "вин(?:о|а|ная|ные|ную|ной)", "водк", "виски", "коньяк", "текил", "ликёр", "ликер", "коктейл",
      "шампанск", "бренди", "джин ", "ром ", "разливн", "крафтов",
      "pivo", "vodka", "kokteil", "konyak",
      // Common brands
      "heineken", "carlsberg", "budweiser", "corona extra", "hennessy", "jack daniel", "johnnie walker", "absolut",
      "jameson", "baltika", "efes", "derbes", "tian[- ]?shan beer",
    ]),
  },
  {
    kind: "adult_massage",
    pattern: w([
      "massage", "masseu", "erotic", "escort", "strip(?:tease| club|per)", "sensual", "intimate", "adult entertainment",
      "body ?to ?body", "happy ending", "nuru", "tantra", "sauna with girls", "xxx", "18\\+",
      "массаж", "эротич", "эскорт", "стрипт", "интим", "тантр", "досуг", "индивидуалк", "relax-салон", "релакс[- ]салон",
      "massazh", "eroti",
    ]),
  },
  {
    kind: "off_topic",
    pattern: exact([
      "casino", "betting", "bookmaker", "vape shop", "hookah shop", "pawn ?shop", "loans?", "microcredit",
      "казино", "букмекер", "ставки", "ломбард", "микрокредит", "займы", "вейп[- ]шоп",
    ]),
  },
];

export interface RuleHit {
  kind: RuleKind;
  field: string;
  match: string;
}

/** Checks named text fields; returns every hit (empty = clean). */
export function checkContent(fields: Record<string, string | null | undefined>): RuleHit[] {
  const hits: RuleHit[] = [];
  for (const [field, raw] of Object.entries(fields)) {
    if (!raw) continue;
    const text = ` ${raw} `;
    for (const rule of RULES) {
      const m = text.match(rule.pattern);
      if (m) hits.push({ kind: rule.kind, field, match: m[0].trim() });
    }
  }
  return hits;
}
