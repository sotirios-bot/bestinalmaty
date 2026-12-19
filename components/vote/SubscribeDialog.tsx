"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { startVoterSignup, verifyVoterCode } from "@/app/actions/voter";
import { track } from "@/lib/analytics/events";
import { btn, errorText, field, label } from "@/components/ui/styles";
import { Turnstile } from "./Turnstile";

export interface SubscribeLabels {
  title: string;
  body: string;
  email: string;
  newsletterConsent: string;
  dataConsent: string;
  privacyLink: string;
  sendCode: string;
  codeSent: string;
  code: string;
  verify: string;
  changeEmail: string;
  resend: string;
  notSubscribed: string;
  close: string;
  loading: string;
  errors: Record<string, string>;
  genericError: string;
}

/**
 * Subscribe-to-vote: consent + email → beehiiv subscription + emailed code →
 * session. Uses a native <dialog> for focus trapping and Esc handling.
 */
export function SubscribeDialog({
  labels,
  privacyHref,
  onClose,
  initialEmail,
}: {
  labels: SubscribeLabels;
  privacyHref: string;
  onClose: (ok: boolean) => void;
  initialEmail?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(initialEmail ?? "");
  const [code, setCode] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [data, setData] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.showModal();
    track({ event: "subscribe_start" });
  }, []);

  const err = (key: string) => labels.errors[key] ?? labels.genericError;

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await startVoterSignup({ email, newsletterConsent: newsletter, dataConsent: data, turnstileToken: token, honeypot: honeypot.current?.value });
      if (res.ok) setStep("code");
      else setError(err(res.error));
    } catch {
      setError(labels.genericError);
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await verifyVoterCode({ email, code, turnstileToken: token });
      if (!res.ok) setError(err(res.error));
      else if (!res.canVote) setError(labels.notSubscribed);
      else {
        track({ event: "subscribe_verified" });
        onClose(true);
      }
    } catch {
      setError(labels.genericError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose(false);
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-[var(--radius-card)] border-2 border-navy bg-white p-0 text-navy shadow-[var(--shadow-pop)] backdrop:bg-navy/60"
      aria-labelledby="subscribe-title"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="subscribe-title" className="text-2xl">{labels.title}</h2>
          <button type="button" onClick={() => onClose(false)} className="-m-2 rounded-full p-2 hover:bg-grey" aria-label={labels.close}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {step === "email" ? (
          <form onSubmit={sendCode} className="mt-4 space-y-4">
            <p className="text-navy-300">{labels.body}</p>
            <div>
              <label htmlFor="sub-email" className={label}>{labels.email}</label>
              <input id="sub-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} />
            </div>
            {/* Honeypot: hidden from people, filled by bots. */}
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <label className="flex gap-3 text-sm">
              <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-navy" required />
              <span>{labels.newsletterConsent}</span>
            </label>
            <label className="flex gap-3 text-sm">
              <input type="checkbox" checked={data} onChange={(e) => setData(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-navy" required />
              <span>
                {labels.dataConsent}{" "}
                <Link href={privacyHref} className="font-semibold underline" target="_blank" prefetch={false}>
                  {labels.privacyLink}
                </Link>
              </span>
            </label>
            <Turnstile onToken={setToken} />
            {error && <p className={errorText} role="alert">{error}</p>}
            <button type="submit" disabled={busy || !token} className={`${btn.primary} w-full`}>
              {busy ? labels.loading : labels.sendCode}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-4 space-y-4">
            <p className="text-navy-300" aria-live="polite">{labels.codeSent.replace("{email}", email)}</p>
            <div>
              <label htmlFor="sub-code" className={label}>{labels.code}</label>
              <input
                id="sub-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9 ]{6,7}"
                maxLength={7}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`${field} mt-1 text-center text-2xl tracking-[0.4em]`}
                autoFocus
              />
            </div>
            {error && <p className={errorText} role="alert">{error}</p>}
            <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>
              {busy ? labels.loading : labels.verify}
            </button>
            <div className="flex justify-between text-sm">
              <button type="button" className="font-semibold underline" onClick={() => setStep("email")}>{labels.changeEmail}</button>
              <button type="button" className="font-semibold underline" onClick={() => sendCode()} disabled={busy}>{labels.resend}</button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
