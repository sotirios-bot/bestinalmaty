"use client";

import { useEffect, useId, useState } from "react";
import { Check, Copy, MapPin, Send } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { btn, errorText, field, help, label } from "@/components/ui/styles";
import { track } from "@/lib/analytics/events";
import { whatsappUrl } from "@/lib/whatsapp";

export type PackageKey = "video" | "reels" | "unsure";

export interface BriefLabels {
  package: string;
  packages: Record<PackageKey, string>;
  name: string;
  type: string;
  typePlaceholder: string;
  location: string;
  locationHelp: string;
  useLocation: string;
  locating: string;
  locationError: string;
  locationInvalid: string;
  idea: string;
  ideaPlaceholder: string;
  social: string;
  contact: string;
  optional: string;
  required: string;
  preview: string;
  send: string;
  noNumber: string;
  copy: string;
  copied: string;
  sentTitle: string;
  sentBody: string;
  sendAgain: string;
  edit: string;
  /** Lines of the WhatsApp message. */
  msg: { hello: string; package: string; name: string; type: string; location: string; idea: string; social: string; contact: string };
}

const MAPS_LINK = /^(https?:\/\/)?([\w-]+\.)*(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps|2gis\.[a-z]+|go\.2gis\.com)\S*/i;
const COORDS = /^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/;

/**
 * The video brief: a few fields, then WhatsApp opens with the brief written
 * out, ready to send to us. Nothing is stored on the site. Without our number
 * yet (TBD), the brief can still be copied.
 */
export function BriefForm({ labels: L, whatsapp, steps, initial = "video" }: {
  labels: BriefLabels;
  whatsapp: string | null;
  /** "What happens next", shown again once sent. */
  steps: { title: string; body: string }[];
  initial?: PackageKey;
}) {
  const id = useId();
  const [pkg, setPkg] = useState<PackageKey>(initial);
  const [v, setV] = useState({ name: "", type: "", location: "", idea: "", social: "", contact: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locating, setLocating] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  // The package cards above the form pick a package with this event.
  useEffect(() => {
    const pick = (e: Event) => setPkg((e as CustomEvent<PackageKey>).detail);
    window.addEventListener("brief:package", pick);
    return () => window.removeEventListener("brief:package", pick);
  }, []);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value }));

  const lines = [L.msg.hello, "", `${L.msg.package}: ${L.packages[pkg]}`, `${L.msg.name}: ${v.name.trim()}`, `${L.msg.type}: ${v.type.trim()}`];
  const extra: [string, string][] = [
    [L.msg.location, v.location],
    [L.msg.idea, v.idea],
    [L.msg.social, v.social],
    [L.msg.contact, v.contact],
  ];
  for (const [k, val] of extra) if (val.trim()) lines.push(`${k}: ${val.trim()}`);
  const message = lines.join("\n");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!v.name.trim()) e.name = L.required;
    if (!v.type.trim()) e.type = L.required;
    if (v.location.trim() && !MAPS_LINK.test(v.location.trim()) && !COORDS.test(v.location)) e.location = L.locationInvalid;
    setErrors(e);
    if (Object.keys(e).length) document.getElementById(`${id}-${Object.keys(e)[0]}`)?.focus();
    return !Object.keys(e).length;
  };

  const send = () => {
    if (!validate()) return;
    if (!whatsapp) {
      void copy();
      return;
    }
    window.open(whatsappUrl(whatsapp, message)!, "_blank", "noopener");
    track({ event: "brief_send", package: pkg });
    setSent(true);
    window.scrollTo({ top: (document.getElementById(`${id}-top`)?.getBoundingClientRect().top ?? 0) + window.scrollY - 96, behavior: "smooth" });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* The preview stays on screen to copy by hand. */
    }
  };

  const locate = () => {
    if (!navigator.geolocation) return setErrors((p) => ({ ...p, location: L.locationError }));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setV((p) => ({ ...p, location: `https://maps.google.com/?q=${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}` }));
        setErrors((prev) => {
          const rest = { ...prev };
          delete rest.location;
          return rest;
        });
        setLocating(false);
      },
      () => {
        setErrors((p) => ({ ...p, location: L.locationError }));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const fieldProps = (k: keyof typeof v) => ({
    id: `${id}-${k}`,
    value: v[k],
    onChange: set(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id}-${k}-error` : undefined,
  });
  const err = (k: string) => errors[k] && <p id={`${id}-${k}-error`} className={errorText}>{errors[k]}</p>;

  if (sent)
    return (
      <div id={`${id}-top`} className="rounded-[2rem] bg-white p-6 shadow-[var(--shadow-lift)] sm:p-10">
        <p className="text-5xl" aria-hidden="true">🎉</p>
        <h3 className="mt-4 text-3xl" role="status">{L.sentTitle}</h3>
        <p className="mt-3 text-lg">{L.sentBody}</p>
        <ol className="mt-6 space-y-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold ${i === 0 ? "bg-navy text-white" : "bg-yellow"}`}>{i === 0 ? <Check className="h-5 w-5" aria-hidden="true" /> : i + 1}</span>
              <span>
                <span className="block font-extrabold">{s.title}</span>
                <span className="text-navy-300">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          {whatsapp && (
            <a href={whatsappUrl(whatsapp, message)!} target="_blank" rel="noopener" className={btn.primary}>
              <SocialIcon network="whatsapp" className="h-5 w-5" /> {L.sendAgain}
            </a>
          )}
          <button type="button" onClick={copy} className={btn.ghost}>
            {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />} {copied ? L.copied : L.copy}
          </button>
          <button type="button" onClick={() => setSent(false)} className={btn.ghost}>{L.edit}</button>
        </div>
      </div>
    );

  return (
    <form
      id={`${id}-top`}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="grid gap-8 lg:grid-cols-[1.3fr_1fr]"
    >
      <div className="space-y-6 rounded-[2rem] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <fieldset>
          <legend className={label}>{L.package}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {(Object.keys(L.packages) as PackageKey[]).map((k) => (
              <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-3 font-bold ring-2 transition ${pkg === k ? "bg-yellow-100 ring-navy" : "bg-cream ring-transparent hover:ring-navy/20"}`}>
                <input type="radio" name={`${id}-package`} value={k} checked={pkg === k} onChange={() => setPkg(k)} className="h-4 w-4 accent-navy" />
                {L.packages[k]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className={label}>{L.name}</label>
            <input {...fieldProps("name")} className={`${field} mt-1`} autoComplete="organization" maxLength={120} required />
            {err("name")}
          </div>
          <div>
            <label htmlFor={`${id}-type`} className={label}>{L.type}</label>
            <input {...fieldProps("type")} className={`${field} mt-1`} placeholder={L.typePlaceholder} maxLength={120} required />
            {err("type")}
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-location`} className={label}>{L.location} <span className="font-normal text-navy-300">({L.optional})</span></label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <input {...fieldProps("location")} className={`${field} min-w-0 flex-1`} inputMode="url" placeholder="https://maps.app.goo.gl/…" maxLength={500} />
            <button type="button" onClick={locate} disabled={locating} className={`${btn.ghost} shrink-0`}>
              <MapPin className="h-5 w-5" aria-hidden="true" /> {locating ? L.locating : L.useLocation}
            </button>
          </div>
          <p className={help}>{L.locationHelp}</p>
          {err("location")}
        </div>

        <div>
          <label htmlFor={`${id}-idea`} className={label}>{L.idea} <span className="font-normal text-navy-300">({L.optional})</span></label>
          <textarea {...fieldProps("idea")} className={`${field} mt-1 min-h-28`} placeholder={L.ideaPlaceholder} maxLength={800} />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-social`} className={label}>{L.social} <span className="font-normal text-navy-300">({L.optional})</span></label>
            <input {...fieldProps("social")} className={`${field} mt-1`} inputMode="url" maxLength={200} />
          </div>
          <div>
            <label htmlFor={`${id}-contact`} className={label}>{L.contact} <span className="font-normal text-navy-300">({L.optional})</span></label>
            <input {...fieldProps("contact")} className={`${field} mt-1`} autoComplete="name" maxLength={80} />
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-sm font-extrabold uppercase tracking-widest text-coral-700">{L.preview}</p>
        <div className="relative mt-3 rounded-[1.5rem] rounded-tr-md bg-[#dcf8c6] p-5 shadow-[var(--shadow-soft)]">
          <pre className="whitespace-pre-wrap break-words font-sans text-[15px] leading-relaxed">{message}</pre>
        </div>
        <button type="submit" disabled={!whatsapp} className={`${btn.primary} mt-5 w-full px-6 py-4 text-lg`}>
          <SocialIcon network="whatsapp" className="h-6 w-6" /> {L.send} <Send className="h-5 w-5" aria-hidden="true" />
        </button>
        {!whatsapp && <p className="mt-3 rounded-2xl bg-yellow-100 p-3 text-sm font-semibold">{L.noNumber}</p>}
        <button type="button" onClick={() => validate() && void copy()} className={`${btn.ghost} mt-3 w-full`}>
          {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />} {copied ? L.copied : L.copy}
        </button>
      </div>
    </form>
  );
}

/** "Choose this package": picks it in the brief form and scrolls there. */
export function ChoosePackage({ pkg, label, className }: { pkg: PackageKey; label: string; className: string }) {
  return (
    <a
      href="#brief"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent("brief:package", { detail: pkg }));
      }}
    >
      {label}
    </a>
  );
}
