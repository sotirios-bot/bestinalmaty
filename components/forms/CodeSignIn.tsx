"use client";

import { useState } from "react";
import { startOwnerSignin, verifyOwnerSignin } from "@/app/actions/owner";
import { btn, errorText, field, label } from "@/components/ui/styles";
import { Turnstile } from "@/components/vote/Turnstile";

export interface CodeSignInLabels {
  email: string;
  sendCode: string;
  codeSent: string;
  code: string;
  verify: string;
  loading: string;
  errors: Record<string, string>;
  genericError: string;
}

/** Email → 6-digit code → session. Used by the dashboard, the wizard and claims. */
export function CodeSignIn({ labels, onDone }: { labels: CodeSignInLabels; onDone: (email: string) => void }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const err = (k: string) => labels.errors[k] ?? labels.genericError;

  return step === "email" ? (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const r = await startOwnerSignin({ email, turnstileToken: token }).catch(() => ({ ok: false as const, error: "x" }));
        setBusy(false);
        if (r.ok) setStep("code");
        else setError(err(r.error));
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
  ) : (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const r = await verifyOwnerSignin({ email, code }).catch(() => ({ ok: false as const, error: "x" }));
        setBusy(false);
        if (r.ok) onDone(email);
        else setError(err(r.error));
      }}
    >
      <p aria-live="polite">{labels.codeSent.replace("{email}", email)}</p>
      <div>
        <label htmlFor="cs-code" className={label}>{labels.code}</label>
        <input id="cs-code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required value={code} onChange={(e) => setCode(e.target.value)} className={`${field} mt-1 max-w-xs text-center text-2xl tracking-[0.4em]`} autoFocus />
      </div>
      {error && <p className={errorText} role="alert">{error}</p>}
      <button type="submit" disabled={busy} className={btn.primary}>{busy ? labels.loading : labels.verify}</button>
    </form>
  );
}
