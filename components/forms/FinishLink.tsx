"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { finishOwnerLink } from "@/app/actions/owner";
import { btn, errorText } from "@/components/ui/styles";
import { CodeSignIn, type CodeSignInLabels } from "./CodeSignIn";

type Outcome = Awaited<ReturnType<typeof finishOwnerLink>>;

export function FinishLink({ labels: L, signIn, claimPrefix, dashboardHref, genericError }: { labels: Record<string, string>; signIn: CodeSignInLabels; claimPrefix: string; dashboardHref: string; genericError: string }) {
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<Outcome | null>(null);

  async function go() {
    setBusy(true);
    const res = await finishOwnerLink({ token: params.get("t") ?? "", next: params.get("next") ?? undefined }).catch(() => ({ ok: false as const, error: "x" }));
    setBusy(false);
    // Plain sign-in: go straight where the person was heading.
    if (res.ok && !res.submitted && !res.duplicate && !res.invalid) {
      window.location.href = res.next;
      return;
    }
    setR(res);
  }

  if (!r)
    return (
      <>
        <p className="text-lg">{L.linkLead}</p>
        <button type="button" className={`${btn.primary} mt-6`} disabled={busy} onClick={go}>{busy ? signIn.loading : L.linkButton}</button>
      </>
    );

  if (!r.ok)
    return (
      <>
        <p className={errorText} role="alert">{L[`errors.${r.error}`] ?? genericError}</p>
        <div className="mt-6"><CodeSignIn labels={signIn} next={params.get("next") ?? dashboardHref} /></div>
      </>
    );

  return (
    <div role="status" className="space-y-4">
      {r.submitted && <p className="rounded-xl border-2 border-navy bg-yellow p-4 text-lg font-semibold">{L.linkSubmitted.replace("{name}", r.submitted)}</p>}
      {r.duplicate && (
        <p className="text-lg">
          {L.linkDuplicate} <Link className="font-bold underline" href={claimPrefix + r.duplicate}>{L.continueClaim ?? "Claim it"}</Link>
        </p>
      )}
      {r.invalid && <p className="text-lg">{L.linkInvalidListing}</p>}
      <a href={r.next} className={btn.primary}>{L.continue}</a>
    </div>
  );
}
