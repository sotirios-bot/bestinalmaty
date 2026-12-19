/**
 * Vote score: lower bound of the 95% Wilson score interval for the share of
 * up-votes, × 100. Places with few votes can't jump to the top: 1 up-vote
 * scores ~21, 10/10 scores ~72, 100/100 ~96. Mirrors the SQL wilson_score().
 */
export function wilsonScore(up: number, down: number, z = 1.96): number | null {
  const n = up + down;
  if (n === 0) return null;
  const p = up / n;
  const z2 = z * z;
  return (100 * (p + z2 / (2 * n) - z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n))) / (1 + z2 / n);
}

/** Display value 0–100, or null for "New" (no votes). */
export function displayScore(score: number | null | undefined): number | null {
  return score == null ? null : Math.round(score);
}
