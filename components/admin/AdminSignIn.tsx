"use client";

import { useState } from "react";
import { adminStartSignin, adminVerifyCode, adminVerifyTotp } from "@/app/actions/admin";
import { btn, errorText, field, label } from "@/components/ui/styles";

/** Admin sign-in: allowlisted email → emailed code → authenticator (TOTP), set up on first use. */
export function AdminSignIn() {
  const [step, setStep] = useState<"email" | "code" | "totp">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState<{ secret: string; otpauth: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch {
      setError("Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-[var(--radius-card)] border-2 border-navy bg-white p-6">
      <h1 className="text-2xl">Admin sign-in</h1>
      {step === "email" && (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await adminStartSignin(email); if (r.ok) setStep("code"); else setError(r.error); }); }}>
          <label className={label} htmlFor="a-email">Email</label>
          <input id="a-email" type="email" required className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
          <p className="text-sm text-navy-300">If this email is on the admin list, a code is on its way.</p>
          <button className={btn.primary} disabled={busy}>Send code</button>
        </form>
      )}
      {step === "code" && (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await adminVerifyCode(email, code); if (!r.ok) return setError(r.error); if (r.needsSetup && r.secret && r.otpauth) setSetup({ secret: r.secret, otpauth: r.otpauth }); setCode(""); setStep("totp"); }); }}>
          <label className={label} htmlFor="a-code">Email code</label>
          <input id="a-code" inputMode="numeric" required className={field} value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
          <button className={btn.primary} disabled={busy}>Continue</button>
        </form>
      )}
      {step === "totp" && (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await adminVerifyTotp(code); if (r.ok) window.location.reload(); else setError(r.error); }); }}>
          {setup && (
            <div className="rounded-xl bg-grey p-3 text-sm">
              <p className="font-semibold">Set up your authenticator app with this key:</p>
              <code className="mt-1 block break-all font-mono text-base">{setup.secret}</code>
              <a href={setup.otpauth} className="mt-1 inline-block underline">Open in authenticator app</a>
            </div>
          )}
          <label className={label} htmlFor="a-totp">Authenticator code</label>
          <input id="a-totp" inputMode="numeric" required className={field} value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
          <button className={btn.primary} disabled={busy}>Sign in</button>
        </form>
      )}
      {error && <p className={errorText} role="alert">{error}</p>}
    </div>
  );
}
