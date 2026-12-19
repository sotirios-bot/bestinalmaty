"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { VoteTargetType } from "@/db/schema/public";
import { myVotesAction } from "@/app/actions/votes";
import { whoAmI } from "@/app/actions/voter";
import { SubscribeDialog, type SubscribeLabels } from "./SubscribeDialog";

interface Me {
  signedIn: boolean;
  email?: string;
  canVote?: boolean;
}

interface VoterContextValue {
  me: Me | null;
  refresh: () => Promise<Me>;
  /** Opens the subscribe-to-vote dialog; resolves true once the person can vote. */
  requestSignIn: () => Promise<boolean>;
  mine: (type: VoteTargetType, id: string) => 1 | -1 | 0 | undefined;
  setMine: (type: VoteTargetType, id: string, value: 1 | -1 | 0) => void;
  register: (type: VoteTargetType, id: string) => void;
}

const VoterContext = createContext<VoterContextValue | null>(null);

export function useVoter(): VoterContextValue {
  const ctx = useContext(VoterContext);
  if (!ctx) throw new Error("useVoter outside VoterProvider");
  return ctx;
}

/**
 * Client-side voter state. Pages stay fully static: who is signed in and how
 * they voted are fetched after hydration through server actions.
 */
export function VoterProvider({ children, labels, privacyHref }: { children: React.ReactNode; labels: SubscribeLabels; privacyHref: string }) {
  const [me, setMe] = useState<Me | null>(null);
  const [votes, setVotes] = useState<Record<string, 1 | -1 | 0>>({});
  const [dialog, setDialog] = useState(false);
  const pendingResolve = useRef<((ok: boolean) => void) | null>(null);
  const queue = useRef<Map<VoteTargetType, Set<string>>>(new Map());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const meRef = useRef<Me | null>(null);

  const flush = useCallback(async () => {
    timer.current = null;
    if (!meRef.current?.signedIn) return;
    const batches = [...queue.current.entries()];
    queue.current = new Map();
    for (const [type, ids] of batches) {
      const result = await myVotesAction(type, [...ids]);
      setVotes((v) => {
        const next = { ...v };
        for (const id of ids) next[`${type}:${id}`] = result[id] ?? 0;
        return next;
      });
    }
  }, []);

  const schedule = useCallback(() => {
    if (!timer.current) timer.current = setTimeout(flush, 30);
  }, [flush]);

  const refresh = useCallback(async () => {
    const who = await whoAmI();
    meRef.current = who;
    setMe(who);
    return who;
  }, []);

  useEffect(() => {
    // The session cookie is httpOnly; a plain hint cookie says whether asking is worth a request.
    if (!/(?:^|; )bia_si=1/.test(document.cookie)) {
      meRef.current = { signedIn: false };
      setMe(meRef.current);
      return;
    }
    refresh().then((who) => who.signedIn && schedule());
  }, [refresh, schedule]);

  const register = useCallback(
    (type: VoteTargetType, id: string) => {
      if (!queue.current.has(type)) queue.current.set(type, new Set());
      queue.current.get(type)!.add(id);
      if (meRef.current?.signedIn) schedule();
    },
    [schedule],
  );

  const requestSignIn = useCallback(() => {
    setDialog(true);
    return new Promise<boolean>((resolve) => {
      pendingResolve.current = resolve;
    });
  }, []);

  const close = useCallback(
    async (ok: boolean) => {
      setDialog(false);
      if (ok) {
        await refresh();
        // Reload vote state for everything on the page.
        for (const key of Object.keys(votes)) {
          const [type, id] = key.split(":") as [VoteTargetType, string];
          register(type, id);
        }
        schedule();
      }
      pendingResolve.current?.(ok);
      pendingResolve.current = null;
    },
    [refresh, register, schedule, votes],
  );

  const value = useMemo<VoterContextValue>(
    () => ({
      me,
      refresh,
      requestSignIn,
      register,
      mine: (type, id) => votes[`${type}:${id}`],
      setMine: (type, id, v) => setVotes((s) => ({ ...s, [`${type}:${id}`]: v })),
    }),
    [me, refresh, requestSignIn, register, votes],
  );

  return (
    <VoterContext.Provider value={value}>
      {children}
      {dialog && <SubscribeDialog labels={labels} privacyHref={privacyHref} onClose={close} initialEmail={me?.email} />}
    </VoterContext.Provider>
  );
}
