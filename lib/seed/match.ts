/**
 * Rules for the seed importer: a Google Maps place is added (to the review
 * queue) only if Google says it is operating, it sits inside the city, it has
 * a name and an address, and it passes our content rules. Name helpers below
 * are also used to spot duplicates.
 */
import { checkContent } from "@/lib/content/rules";

const LEGAL_FORMS = /\b(тоо|ип|ао|оао|зао|ооо|llp|llc|ltd|inc|jsc|too|ip)\b\.?/giu;

const TRANSLIT: Record<string, string> = {
  а: "a", ә: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "i", і: "i", к: "k", қ: "k",
  л: "l", м: "m", н: "n", ң: "n", о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "u", ф: "f", х: "h", һ: "h",
  ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

/** Lowercase, drop legal forms, quotes and punctuation, transliterate to Latin. */
export function normaliseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[«»"'“”„`’]/g, " ")
    .replace(LEGAL_FORMS, " ")
    .split("")
    .map((c) => TRANSLIT[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/kh/g, "h")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function jaroWinkler(a: string, b: string): number {
  if (a === b) return a.length ? 1 : 0;
  if (!a.length || !b.length) return 0;
  const range = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const am = new Array(a.length).fill(false);
  const bm = new Array(b.length).fill(false);
  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - range); j < Math.min(b.length, i + range + 1); j++) {
      if (bm[j] || a[i] !== b[j]) continue;
      am[i] = bm[j] = true;
      matches++;
      break;
    }
  }
  if (!matches) return 0;
  let t = 0;
  let k = 0;
  for (let i = 0; i < a.length; i++) {
    if (!am[i]) continue;
    while (!bm[k]) k++;
    if (a[i] !== b[k]) t++;
    k++;
  }
  const jaro = (matches / a.length + matches / b.length + (matches - t / 2) / matches) / 3;
  let prefix = 0;
  while (prefix < 4 && a[prefix] === b[prefix]) prefix++;
  return jaro + prefix * 0.1 * (1 - jaro);
}

function trigrams(s: string): Set<string> {
  const padded = `  ${s} `;
  const out = new Set<string>();
  for (let i = 0; i < padded.length - 2; i++) out.add(padded.slice(i, i + 3));
  return out;
}

export function trigramSimilarity(a: string, b: string): number {
  const ta = trigrams(a);
  const tb = trigrams(b);
  let inter = 0;
  for (const t of ta) if (tb.has(t)) inter++;
  return inter / (ta.size + tb.size - inter || 1);
}

/** Best of Jaro-Winkler and trigram similarity on normalised names; token order ignored. */
export function nameSimilarity(a: string, b: string): number {
  const na = normaliseName(a);
  const nb = normaliseName(b);
  const sorted = (s: string) => s.split(" ").sort().join(" ");
  return Math.max(jaroWinkler(na, nb), jaroWinkler(sorted(na), sorted(nb)), trigramSimilarity(na, nb));
}

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371008.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface SourcePlace {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string | null;
  website?: string | null;
  businessStatus?: string | null;
}

export interface MatchDecision {
  decision: "import" | "skip";
  reason: string;
}

/** Applies the rules to one Google place. bounds: [west, south, east, north]. */
export function decide(google: SourcePlace, bounds: [number, number, number, number]): MatchDecision {
  if (google.businessStatus !== "OPERATIONAL") return { decision: "skip", reason: `google_status_${(google.businessStatus ?? "unknown").toLowerCase()}` };
  const [w, s, e, n] = bounds;
  if (!(google.lng >= w && google.lng <= e && google.lat >= s && google.lat <= n)) return { decision: "skip", reason: "outside_city" };
  if (!google.name.trim() || !google.address.trim()) return { decision: "skip", reason: "missing_name_or_address" };
  if (checkContent({ name: google.name }).length) return { decision: "skip", reason: "content_rules" };
  return { decision: "import", reason: "ok" };
}
