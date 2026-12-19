import Link from "next/link";
import { MapPin } from "lucide-react";
import { VoteButtons, type VoteLabels } from "@/components/vote/VoteButtons";
import type { NeighbourhoodCard as Card } from "@/lib/data/neighbourhoods";
import type { Translator } from "@/lib/i18n/messages";
import { ScoreBadge } from "./ScoreBadge";

export function NeighbourhoodCard({ n, t, href, voteLabels, rank, scoreField = "score", showVotes = true }: { n: Card; t: Translator; href: (p: string) => string; voteLabels: VoteLabels; rank?: number; scoreField?: "score" | "monthScore"; showVotes?: boolean }) {
  return (
    <li className="relative flex gap-4 rounded-[var(--radius-card)] border-2 border-navy bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]">
      {rank != null && <span className="hidden w-8 shrink-0 pt-3 text-center text-2xl font-extrabold tabular-nums text-navy/30 sm:block">{rank}</span>}
      <ScoreBadge score={scoreField === "monthScore" ? n.monthScore : n.score} newLabel={t("common.new")} scoreLabel={t("common.score")} />
      <div className="min-w-0 flex-1">
        <h3 className="text-lg">
          <Link href={href(`/n/${n.slug}`)} className="after:absolute after:inset-0 hover:underline">{n.name}</Link>
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-navy-300">
          <MapPin className="h-4 w-4" aria-hidden="true" />
          {n.districtName ? `${n.districtName} · ` : ""}
          {n.listingCount === 1 ? t("common.listing") : t("common.listings", { n: n.listingCount })}
        </p>
        {showVotes && (
          <div className="relative z-10 mt-3">
            <VoteButtons targetType="neighbourhood" targetId={n.id} up={n.up} down={n.down} labels={voteLabels} size="sm" />
          </div>
        )}
      </div>
    </li>
  );
}
