"use client";

import { useEffect, useState } from "react";
import { startClaimAction, uploadClaimDocumentAction, verifyClaimCodeAction } from "@/app/actions/claim";
import { whoAmI } from "@/app/actions/voter";
import { btn, errorText, field, help, label } from "@/components/ui/styles";
import { track } from "@/lib/analytics/events";
import { CodeSignIn, type CodeSignInLabels } from "./CodeSignIn";

type Method = "code_email" | "code_phone" | "document";

export function ClaimFlow({ slug, listingId, domain, phone, labels, signIn, dashboardHref }: { slug: string; listingId: string; domain: string | null; phone: string | null; labels: Record<string, string>; signIn: CodeSignInLabels; dashboardHref: string }) {
  const L = labels;
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [method, setMethod] = useState<Method>(domain ? "code_email" : phone ? "code_phone" : "document");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"choose" | "code" | "submitted" | "verified">("choose");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    whoAmI().then((w) => setSignedIn(w.signedIn)).catch(() => setSignedIn(false));
  }, []);
  const err = (k: string) => L[`errors.${k}`] ?? L[k] ?? L.genericError;

  if (signedIn === null) return <p>{L.loading}</p>;
  if (!signedIn) return <CodeSignIn labels={signIn} onDone={() => setSignedIn(true)} />;
  if (stage === "submitted") return <p className="rounded-xl bg-yellow p-4 font-semibold" role="status">{L.submitted}</p>;
  if (stage === "verified")
    return (
      <div className="rounded-xl bg-yellow p-4" role="status">
        <p className="font-semibold">{L.verifiedNow}</p>
        <a href={dashboardHref} className={`${btn.primary} mt-3`}>{L.dashboard}</a>
      </div>
    );

  async function start(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    track({ event: "claim_start", listing_id: listingId });
    try {
      if (method === "document") {
        const fd = new FormData(e.currentTarget);
        fd.set("slug", slug);
        const r = await uploadClaimDocumentAction(fd);
        if (r.ok) setStage("submitted");
        else setError(err(r.error));
      } else {
        const r = await startClaimAction({ slug, method, businessEmail: email });
        if (!r.ok) setError(err(r.error));
        else setStage(method === "code_email" ? "code" : "submitted");
      }
    } catch {
      setError(L.genericError);
    } finally {
      setBusy(false);
    }
  }

  if (stage === "code")
    return (
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          const r = await verifyClaimCodeAction({ slug, businessEmail: email, code }).catch(() => ({ ok: false as const, error: "x" }));
          setBusy(false);
          if (r.ok) {
            track({ event: "claim_verified", listing_id: listingId });
            setStage("verified");
          } else setError(err(r.error));
        }}
      >
        <p>{L.codeSent.replace("{email}", email)}</p>
        <input inputMode="numeric" autoComplete="one-time-code" maxLength={7} required value={code} onChange={(e) => setCode(e.target.value)} className={`${field} max-w-xs text-center text-2xl tracking-[0.4em]`} aria-label={signIn.code} autoFocus />
        {error && <p className={errorText} role="alert">{error}</p>}
        <button className={btn.primary} disabled={busy}>{L.verify}</button>
      </form>
    );

  return (
    <form className="space-y-5" onSubmit={start}>
      <fieldset className="space-y-3">
        <legend className={label}>{L.method}</legend>
        {(["code_email", "code_phone", "document"] as Method[]).map((m) => {
          const disabled = (m === "code_email" && !domain) || (m === "code_phone" && !phone);
          return (
            <label key={m} className={`flex gap-3 rounded-xl border-2 p-3 ${method === m ? "border-navy bg-yellow/40" : "border-navy/20"} ${disabled ? "opacity-50" : "cursor-pointer"}`}>
              <input type="radio" name="method" value={m} checked={method === m} disabled={disabled} onChange={() => setMethod(m)} className="mt-1 accent-navy" />
              <span>{L[m === "code_email" ? "methodEmail" : m === "code_phone" ? "methodPhone" : "methodDocument"]}</span>
            </label>
          );
        })}
        {!domain && <p className={help}>{L.noWebsite}</p>}
      </fieldset>
      {method === "code_email" && domain && (
        <div>
          <label className={label} htmlFor="cl-email">{L.businessEmail}</label>
          <input id="cl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} placeholder={`name@${domain}`} />
          <p className={help}>{L.businessEmailHelp.replace("{domain}", domain)}</p>
        </div>
      )}
      {method === "code_phone" && phone && <p className={help}>{L.phoneHelp.replace("{phone}", phone)}</p>}
      {method === "document" && (
        <div>
          <input type="file" name="file" required accept="application/pdf,image/jpeg,image/png" className="block" aria-label={L.methodDocument} />
          <p className={help}>{L.documentHelp}</p>
        </div>
      )}
      {error && <p className={errorText} role="alert">{error}</p>}
      <button className={btn.primary} disabled={busy}>{busy ? L.loading : L.submit}</button>
    </form>
  );
}
