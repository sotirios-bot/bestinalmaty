"use client";

import { useState } from "react";
import { startCheckoutAction } from "@/app/actions/payments";
import { btn } from "@/components/ui/styles";
import { track } from "@/lib/analytics/events";

export function UpgradeButton({ listingId, label, unavailable, error }: { listingId: string; label: string; unavailable: string; error: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <button
        type="button"
        className={btn.yellow}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const r = await startCheckoutAction(listingId).catch(() => ({ ok: false as const, error: "x" }));
          setBusy(false);
          if (r.ok) {
            track({ event: "begin_checkout", listing_id: listingId, value: r.value, currency: "KZT" });
            window.location.href = r.url;
          } else setMsg(r.error === "payment_unavailable" ? unavailable : error);
        }}
      >
        {label}
      </button>
      {msg && <p className="mt-2 text-sm font-semibold" role="status">{msg}</p>}
    </div>
  );
}
