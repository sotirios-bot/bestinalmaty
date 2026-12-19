/**
 * Matching rules for the seed importer (brief section 7): a place is seeded
 * only if Google and 2GIS both have it, the names match, the two pins are
 * within 75 m, and Google says it's operating.
 */

export const MIN_NAME_SIMILARITY = 0.85;
export const MAX_DISTANCE_M = 75;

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
  /** Google only */
  businessStatus?: string | null;
}

export interface MatchDecision {
  decision: "import" | "skip";
  reason: string;
  nameSimilarity: number | null;
  distanceM: number | null;
  twogis: SourcePlace | null;
}

/** Picks the best 2GIS match for a Google place and applies the rules. */
export function decide(google: SourcePlace, twogisCandidates: SourcePlace[]): MatchDecision {
  if (google.businessStatus !== "OPERATIONAL") {
    return { decision: "skip", reason: `google_status_${(google.businessStatus ?? "unknown").toLowerCase()}`, nameSimilarity: null, distanceM: null, twogis: null };
  }
  let best: { p: SourcePlace; sim: number; dist: number } | null = null;
  for (const p of twogisCandidates) {
    const sim = nameSimilarity(google.name, p.name);
    const dist = distanceMeters(google, p);
    if (!best || sim > best.sim || (sim === best.sim && dist < best.dist)) best = { p, sim, dist };
  }
  if (!best) return { decision: "skip", reason: "not_in_2gis", nameSimilarity: null, distanceM: null, twogis: null };
  const base = { nameSimilarity: Number(best.sim.toFixed(3)), distanceM: Math.round(best.dist), twogis: best.p };
  if (best.sim < MIN_NAME_SIMILARITY) return { decision: "skip", reason: "name_mismatch", ...base };
  if (best.dist > MAX_DISTANCE_M) return { decision: "skip", reason: "too_far", ...base };
  return { decision: "import", reason: "matched", ...base };
}
