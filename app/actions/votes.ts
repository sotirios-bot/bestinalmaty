"use server";

import { revalidateTag } from "next/cache";
import type { VoteTargetType } from "@/db/schema/public";
import type { ActionResult } from "@/lib/actions";
import { getSession } from "@/lib/auth/session";
import { canVote } from "@/lib/auth/voter";
import { tags } from "@/lib/cache-tags";
import { requestCity } from "@/lib/city/request";
import { cityId } from "@/lib/data/city";
import { ipHash } from "@/lib/security/crypto";
import { hitAll } from "@/lib/security/rate-limit";
import { clientIp } from "@/lib/security/request";
import { grantTurnstilePass, hasTurnstilePass } from "@/lib/security/turnstile-pass";
import { castVote, myVotes, type TallySnapshot } from "@/lib/votes/service";

const UUID = /^[0-9a-f-]{36}$/i;

export async function castVoteAction(input: {
  targetType: VoteTargetType;
  targetId: string;
  value: 1 | -1;
  turnstileToken?: string | null;
}): Promise<ActionResult<{ tally: TallySnapshot }> | { ok: false; error: "turnstile_required" }> {
  if (!["listing", "neighbourhood"].includes(input.targetType) || !UUID.test(input.targetId) || ![1, -1].includes(input.value)) {
    return { ok: false, error: "invalid" };
  }
  const session = await getSession();
  if (!session) return { ok: false, error: "signin_required" };
  const city = await requestCity();
  if (!(await canVote(session.person, city))) return { ok: false, error: "not_subscribed" };

  const ip = await clientIp();
  if (!(await hasTurnstilePass(session.id))) {
    if (!input.turnstileToken || !(await grantTurnstilePass(session.id, input.turnstileToken, ip))) {
      return { ok: false, error: "turnstile_required" };
    }
  }

  const ipH = ipHash(ip);
  const allowed = await hitAll([
    { key: `vote:person:${session.person.id}`, max: 40, windowSeconds: 3600 },
    { key: `vote:ip:${ipH}`, max: 80, windowSeconds: 3600 },
    { key: `vote:target:${session.person.id}:${input.targetId}`, max: 10, windowSeconds: 86400 },
  ]);
  if (!allowed) return { ok: false, error: "rate_limited" };

  try {
    const tally = await castVote({
      cityId: await cityId(city.slug),
      timezone: city.timezone,
      voterId: session.person.id,
      target: { type: input.targetType, id: input.targetId },
      value: input.value,
      toggle: true,
      ipHash: ipH,
    });
    // Counts on cached pages refresh in the background; the voter sees `tally` straight away.
    revalidateTag(tags.votes(city.slug), "max");
    return { ok: true, tally };
  } catch {
    return { ok: false, error: "invalid" };
  }
}

/** The signed-in voter's votes on the given targets (for highlighting thumbs). */
export async function myVotesAction(targetType: VoteTargetType, ids: string[]): Promise<Record<string, 1 | -1>> {
  const session = await getSession();
  if (!session) return {};
  return myVotes(session.person.id, targetType, ids.filter((i) => UUID.test(i)).slice(0, 200));
}
