import Link from "next/link";
import { BadgeCheck, MapPin, PlayCircle } from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icons";
import { VoteButtons, type VoteLabels } from "@/components/vote/VoteButtons";
import type { ListingCard as Card } from "@/lib/data/listings";
import type { MessageKey, Translator } from "@/lib/i18n/messages";
import { ScoreBadge } from "./ScoreBadge";

/** One listing in a ranked list. Server component; the vote buttons are a client island. */
export function ListingCard({
  card,
  rank,
  t,
  href,
  voteLabels,
  scoreField = "score",
}: {
  card: Card;
  rank?: number;
  t: Translator;
  href: (p: string) => string;
  voteLabels: VoteLabels;
  scoreField?: "score" | "monthScore";
}) {
  const score = scoreField === "monthScore" ? card.monthScore : card.score;
  return (
    <li className={`relative flex gap-4 rounded-[var(--radius-card)] border-2 border-navy bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)] sm:p-5 ${card.verified ? "ring-4 ring-yellow" : ""}`}>
      {rank != null && (
        <span className="hidden w-8 shrink-0 pt-3 text-center text-2xl font-extrabold tabular-nums text-navy/30 sm:block" aria-label={`#${rank}`}>
          {rank}
        </span>
      )}
      <ScoreBadge score={score} newLabel={t("common.new")} scoreLabel={t("common.score")} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg leading-tight sm:text-xl">
            <Link href={href(`/p/${card.slug}`)} className="after:absolute after:inset-0 hover:underline">
              {card.name}
            </Link>
          </h3>
          {card.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-navy px-2 py-0.5 text-xs font-bold text-yellow">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t("common.verified")}
            </span>
          )}
          {card.hasVideo && (
            <span className="inline-flex items-center gap-1 rounded-full border border-navy px-2 py-0.5 text-xs font-semibold">
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {t("common.video")}
            </span>
          )}
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-navy-300">
          <span className="inline-flex items-center gap-1">
            <CategoryIcon categoryKey={card.categoryKey} className="h-4 w-4" />
            {t(`categories.${card.categoryKey}` as MessageKey)}
          </span>
          {card.neighbourhoodName && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {card.neighbourhoodName}
            </span>
          )}
          {card.priceLevel && <span aria-label={t("common.priceLevel", { n: card.priceLevel })}>{"₸".repeat(card.priceLevel)}</span>}
        </p>
        <div className="relative z-10 mt-3">
          <VoteButtons targetType="listing" targetId={card.id} up={card.up} down={card.down} labels={voteLabels} size="sm" />
        </div>
      </div>
    </li>
  );
}

export function ListingList({ children }: { children: React.ReactNode }) {
  return <ol className="grid gap-4">{children}</ol>;
}
