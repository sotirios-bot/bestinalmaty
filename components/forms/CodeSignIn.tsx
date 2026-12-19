"use client";

import { useState } from "react";
import { startOwnerSignin } from "@/app/actions/owner";
import { btn, errorText, field, label } from "@/components/ui/styles";
import { Turnstile } from "@/components/forms/Turnstile";

export interface CodeSignInLabels {
  email: string;
  sendCode: string;
  linkSent: string;
  code: string;
  loading: string;
  errors: Record<string, string>;
  genericError: string;
}

/**
 * Email → sign-in link. Used by the dashboard, /signin and claims. `next` is
 * where the link lands; defaults to the page the person is on now.
 */
export function CodeSignIn({ labels, next, preferQueryNext }: { labels: CodeSignInLabels; next?: string; preferQueryNext?: boolean }) {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sent)
    return (
      <p className="rounded-xl border-2 border-navy bg-yellow p-4 font-semibold" role="status">
        {labels.linkSent.replace("{email}", email)}
      </p>
    );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const q = preferQueryNext ? new URLSearchParams(window.location.search).get("next") : null;
        const target = q && q.startsWith("/") && !q.startsWith("//") ? q : (next ?? window.location.pathname + window.location.search);
        const r = await startOwnerSignin({ email, next: target, turnstileToken: token }).catch(() => ({ ok: false as const, error: "x" }));
        setBusy(false);
        if (r.ok) setSent(true);
        else setError(labels.errors[r.error] ?? labels.genericError);
      }}
    >
      <div>
        <label htmlFor="cs-email" className={label}>{labels.email}</label>
        <input id="cs-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} />
      </div>
      <Turnstile onToken={setToken} />
      {error && <p className={errorText} role="alert">{error}</p>}
      <button type="submit" disabled={busy || !token} className={btn.primary}>{busy ? labels.loading : labels.sendCode}</button>
    </form>
  );
}
