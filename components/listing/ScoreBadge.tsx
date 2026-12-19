import { displayScore } from "@/lib/votes/score";

/** Vote score 0–100 in a yellow disc, or "New" when there are no votes yet. */
export function ScoreBadge({ score, newLabel, scoreLabel, size = "md" }: { score: number | null; newLabel: string; scoreLabel: string; size?: "sm" | "md" | "lg" }) {
  const value = displayScore(score);
  const dims = size === "lg" ? "h-20 w-20 text-3xl" : size === "sm" ? "h-10 w-10 text-sm" : "h-14 w-14 text-xl";
  return (
    <span
      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-full border-2 border-navy font-extrabold tabular-nums ${dims} ${value == null ? "bg-white" : "bg-yellow"}`}
      title={value == null ? newLabel : `${scoreLabel}: ${value}/100`}
    >
      {value == null ? <span className="text-[0.6em] uppercase tracking-wide">{newLabel}</span> : value}
      <span className="sr-only">{value == null ? "" : ` ${scoreLabel} ${value} / 100`}</span>
    </span>
  );
}
