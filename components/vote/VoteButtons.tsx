"use client";

import { useEffect, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import type { VoteTargetType } from "@/db/schema/public";
import { castVoteAction } from "@/app/actions/votes";
import { track } from "@/lib/analytics/events";
import { Turnstile } from "./Turnstile";
import { useVoter } from "./VoterProvider";

export interface VoteLabels {
  up: string;
  down: string;
  error: string;
  rateLimited: string;
  securityCheck: string;
}

/**
 * Thumbs up / down. Counts come from the (cached) page and are replaced by the
 * server's fresh tally after a vote. Clicking your current vote removes it.
 */
export function VoteButtons({
  targetType,
  targetId,
  up: initialUp,
  down: initialDown,
  labels,
  size = "md",
}: {
  targetType: VoteTargetType;
  targetId: string;
  up: number;
  down: number;
  labels: VoteLabels;
  size?: "sm" | "md";
}) {
  const voter = useVoter();
  const [counts, setCounts] = useState({ up: initialUp, down: initialDown });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<null | ((token: string) => void)>(null);
  const mine = voter.mine(targetType, targetId) ?? 0;

  useEffect(() => voter.register(targetType, targetId), [voter, targetType, targetId]);

  async function vote(value: 1 | -1, token?: string): Promise<void> {
    setBusy(true);
    setError(null);
    track({ event: "vote_start", target_type: targetType, target_id: targetId, value });
    try {
      const res = await castVoteAction({ targetType, targetId, value, turnstileToken: token });
      if (res.ok) {
        setCounts({ up: res.tally.up, down: res.tally.down });
        voter.setMine(targetType, targetId, res.tally.mine);
        track({ event: "vote_cast", target_type: targetType, target_id: targetId, value });
        return;
      }
      if (res.error === "signin_required" || res.error === "not_subscribed") {
        setBusy(false);
        if (await voter.requestSignIn()) return vote(value);
        return;
      }
      if (res.error === "turnstile_required") {
        setBusy(false);
        setChallenge(() => (t: string) => {
          setChallenge(null);
          void vote(value, t);
        });
        return;
      }
      setError(res.error === "rate_limited" ? labels.rateLimited : labels.error);
    } catch {
      setError(labels.error);
    } finally {
      setBusy(false);
    }
  }

  const base = size === "sm" ? "h-9 px-3 text-sm gap-1.5" : "h-11 px-4 gap-2";
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-2" role="group" aria-label={`${labels.up} / ${labels.down}`}>
        <button
          type="button"
          onClick={() => vote(1)}
          disabled={busy}
          aria-pressed={mine === 1}
          className={`inline-flex items-center rounded-full border-2 border-navy font-bold tabular-nums transition active:scale-95 disabled:opacity-60 ${base} ${mine === 1 ? "bg-navy text-yellow" : "bg-white hover:bg-yellow"}`}
        >
          <ThumbsUp className={icon} aria-hidden="true" />
          <span className="sr-only">{labels.up}</span>
          {counts.up}
        </button>
        <button
          type="button"
          onClick={() => vote(-1)}
          disabled={busy}
          aria-pressed={mine === -1}
          className={`inline-flex items-center rounded-full border-2 border-navy font-bold tabular-nums transition active:scale-95 disabled:opacity-60 ${base} ${mine === -1 ? "bg-navy text-white" : "bg-white hover:bg-grey"}`}
        >
          <ThumbsDown className={icon} aria-hidden="true" />
          <span className="sr-only">{labels.down}</span>
          {counts.down}
        </button>
      </div>
      {challenge && (
        <div className="text-sm">
          <p className="font-semibold">{labels.securityCheck}</p>
          <Turnstile onToken={challenge} />
        </div>
      )}
      {error && (
        <p className="text-sm font-semibold text-[#b42318]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
