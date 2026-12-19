"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { findExistingAction } from "@/app/actions/listing";
import { field } from "@/components/ui/styles";

type Result = Awaited<ReturnType<typeof findExistingAction>>[number];

export function ClaimSearch(props: { claimPrefix: string; placeholder: string; claimLabel: string; claimedLabel: string; noneLabel: string; addLabel: string; addHref: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);
  useEffect(() => {
    if (q.trim().length < 2) return;
    const id = setTimeout(() => findExistingAction(q).then(setResults).catch(() => setResults([])), 300);
    return () => clearTimeout(id);
  }, [q]);
  const shown = q.trim().length < 2 ? null : results;
  return (
    <div>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={async (e) => {
          if (e.key !== "Enter" || q.trim().length < 2) return;
          e.preventDefault();
          // Enter: search now, then open the first claimable match.
          const r = shown ?? (await findExistingAction(q).catch(() => []));
          setResults(r);
          const first = r.find((x) => !x.claimed);
          if (first) router.push(props.claimPrefix + first.slug);
        }}
        className={field}
        placeholder={props.placeholder}
        aria-label={props.placeholder}
        autoComplete="off"
      />
      {shown && (
        <ul className="mt-3 divide-y divide-line rounded-xl border-2 border-navy/20" aria-live="polite">
          {shown.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <span>
                <span className="block font-bold">{r.name}</span>
                <span className="text-sm text-navy-300">{r.address}</span>
              </span>
              {r.claimed ? (
                <span className="text-sm font-semibold text-navy-300">{props.claimedLabel}</span>
              ) : (
                <Link href={props.claimPrefix + r.slug} className="shrink-0 rounded-full bg-navy px-4 py-1.5 text-sm font-bold text-white" prefetch={false}>{props.claimLabel}</Link>
              )}
            </li>
          ))}
          {shown.length === 0 && (
            <li className="flex items-center justify-between px-4 py-3">
              <span>{props.noneLabel}</span>
              <Link href={props.addHref} className="font-bold underline" prefetch={false}>{props.addLabel}</Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
