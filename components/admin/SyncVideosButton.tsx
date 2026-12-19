"use client";

import { useState } from "react";
import { syncVideosNowAction } from "@/app/actions/admin";
import { btn } from "@/components/ui/styles";

export function SyncVideosButton() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={btn.primary}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const r = await syncVideosNowAction().catch((e: Error) => ({ ok: false as const, error: e.message }));
          setBusy(false);
          setMsg(r.ok ? r.message : `Failed: ${r.error}`);
        }}
      >
        {busy ? "Syncing…" : "Sync videos now"}
      </button>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );
}
