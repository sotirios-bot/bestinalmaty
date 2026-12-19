"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { sendMessageAction } from "@/app/actions/contact";
import { btn, errorText, field, label } from "@/components/ui/styles";
import { Turnstile } from "@/components/forms/Turnstile";

/** Contact, collaborate and claim forms (stored in the pii schema, emailed to the team). */
export function MessageForm({ kind, labels, topics, privacyHref, listingSlug, defaultMessage }: { kind: "contact" | "collaborate" | "claim"; labels: Record<string, string>; topics?: Record<string, string>; privacyHref: string; listingSlug?: string; defaultMessage?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const hp = useRef<HTMLInputElement>(null);
  if (state === "sent") return <p className="rounded-xl bg-yellow p-4 font-semibold" role="status">{labels.sent}</p>;
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("busy");
        setError(null);
        const r = await sendMessageAction({
          kind,
          listingSlug,
          name: String(f.get("name") ?? ""),
          email: String(f.get("email") ?? ""),
          company: String(f.get("company") ?? ""),
          topic: topics ? String(f.get("topic") ?? "") : undefined,
          message: String(f.get("message") ?? ""),
          consent: f.get("consent") === "on",
          turnstileToken: token,
          honeypot: hp.current?.value,
        }).catch(() => ({ ok: false as const, error: "x" }));
        if (r.ok) setState("sent");
        else {
          setState("idle");
          setError(labels[`errors.${r.error}`] ?? labels.genericError);
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="mf-name">{labels.name}</label>
          <input id="mf-name" name="name" required autoComplete="name" className={`${field} mt-1`} />
        </div>
        <div>
          <label className={label} htmlFor="mf-email">{labels.email}</label>
          <input id="mf-email" name="email" type="email" required autoComplete="email" className={`${field} mt-1`} />
        </div>
      </div>
      {kind !== "contact" && (
        <div>
          <label className={label} htmlFor="mf-company">{labels.company}</label>
          <input id="mf-company" name="company" autoComplete="organization" className={`${field} mt-1`} />
        </div>
      )}
      {topics && (
        <div>
          <label className={label} htmlFor="mf-topic">{labels.kind}</label>
          <select id="mf-topic" name="topic" className={`${field} mt-1`}>
            {Object.entries(topics).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label className={label} htmlFor="mf-message">{labels.message}</label>
        <textarea id="mf-message" name="message" required minLength={20} rows={6} defaultValue={defaultMessage} className={`${field} mt-1`} />
      </div>
      <input ref={hp} name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />
        <span>
          {labels.consent} <Link href={privacyHref} className="underline" prefetch={false}>{labels.privacy}</Link>
        </span>
      </label>
      <Turnstile onToken={setToken} />
      {error && <p className={errorText} role="alert">{error}</p>}
      <button type="submit" disabled={state === "busy" || !token} className={btn.primary}>{state === "busy" ? labels.loading : labels.send}</button>
    </form>
  );
}
