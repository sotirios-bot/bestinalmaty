"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ownerStatusAction, submitListingAction } from "@/app/actions/listing";
import { PinPicker } from "@/components/map/PinPicker";
import { btn, errorText, field, help, label } from "@/components/ui/styles";
import { Turnstile } from "@/components/forms/Turnstile";
import { track } from "@/lib/analytics/events";
import { googleMapsUrl } from "@/lib/ui/maps";
import { HoursEditor, type Slot } from "./HoursEditor";

interface Draft {
  name: string;
  categoryKey: string;
  otherCategory: string;
  shortDescription: string;
  bestFor: string;
  starRating: number | null;
  address: string;
  lat: number | null;
  lng: number | null;
  phone: string;
  whatsapp: string;
  website: string;
  priceLevel: number | null;
  hours: Slot[];
  plan: "free" | "paid";
}

const EMPTY: Draft = {
  name: "",
  categoryKey: "",
  otherCategory: "",
  shortDescription: "",
  bestFor: "",
  starRating: null,
  address: "",
  lat: null,
  lng: null,
  phone: "",
  whatsapp: "",
  website: "",
  priceLevel: null,
  hours: [],
  plan: "paid",
};
const OTHER = "other";
const STEPS = ["basics", "location", "contact", "plan", "review"] as const;
/** Progress is kept in this browser only, so nothing needs an account until the last step. */
const STORE_KEY = "bia_listing_draft";

export interface WizardProps {
  labels: Record<string, string>;
  categories: { key: string; label: string }[];
  days: string[];
  center: { lat: number; lng: number };
  /** Benefits listed on each plan card. */
  planFeatures: { free: string[]; paid: string[] };
  planPrice: { free: string; paid: string };
  claimPrefix: string;
  dashboardHref: string;
  priceLabel: string;
  authErrors: Record<string, string>;
  emailLabel: string;
  common: { back: string; next: string; loading: string; error: string; optional: string };
}

/** /list: one question per screen. The email is asked for, and confirmed by link, only at the end. */
export function ListingWizard(p: WizardProps) {
  const L = p.labels;
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(EMPTY);
  const [ready, setReady] = useState(false);
  const [owner, setOwner] = useState<{ signedIn: boolean; email?: string }>({ signedIn: false });
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [done, setDone] = useState<"submitted" | "emailSent" | null>(null);
  const hp = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null") as { step?: number; data?: Partial<Draft>; email?: string } | null;
      if (saved?.data) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setD({ ...EMPTY, ...saved.data });
        setStep(Math.max(0, Math.min(saved.step ?? 0, STEPS.length - 1)));
        if (saved.email) setEmail(saved.email);
      }
    } catch {
      /* ignore a broken saved draft */
    }
    setReady(true);
    ownerStatusAction().then(setOwner, () => {});
  }, []);

  useEffect(() => {
    if (!ready || done) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ step, data: d, email }));
    } catch {
      /* storage full or blocked: the wizard still works */
    }
  }, [ready, done, step, d, email]);

  useEffect(() => {
    if (!ready) return;
    heading.current?.focus();
    track({ event: "listing_wizard_step", step: step + 1, plan: d.plan });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const e = (k: string) => (errors[k] ? <p className={errorText} role="alert">{L[`errors.${errors[k]}`] ?? errors[k]}</p> : null);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (STEPS[step] === "basics") {
      if (d.name.trim().length < 2) errs.name = "name_required";
      if (!d.categoryKey) errs.category = "category_required";
      if (d.categoryKey === OTHER && d.otherCategory.trim().length < 2) errs.otherCategory = "other_required";
      if (d.shortDescription.length > 300) errs.shortDescription = "too_long";
    }
    if (STEPS[step] === "location") {
      if (d.address.trim().length < 4) errs.address = "address_required";
      if (d.lat == null || d.lng == null) errs.location = "outside_city";
    }
    if (STEPS[step] === "contact" && d.website && !/^(https?:\/\/)?[^\s.]+\.[^\s]+$/i.test(d.website)) errs.website = "website_invalid";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (validate()) setStep(step + 1);
  }

  async function submit() {
    setBusy(true);
    setErrors({});
    const r = await submitListingAction({
      listing: { ...d, lat: d.lat ?? 0, lng: d.lng ?? 0, starRating: d.categoryKey === "hotels" ? d.starRating : null },
      email: owner.signedIn ? undefined : email,
      agree,
      turnstileToken: token,
      honeypot: hp.current?.value,
    }).catch(() => ({ ok: false as const, error: "x" }));
    setBusy(false);
    if (r.ok) {
      localStorage.removeItem(STORE_KEY);
      setDone(r.emailSent ? "emailSent" : "submitted");
      return;
    }
    if ("errors" in r) {
      const errs = r.errors as Record<string, string>;
      setErrors(errs);
      const msg = errs.content ? (L["errors.content_rules"] ?? "").replace("{rules}", (r.rules ?? []).join(", ")) : null;
      if (msg) setErrors({ ...errs, content: msg });
    } else if ("duplicate" in r) setErrors({ submit: "duplicate", duplicate: r.duplicate.slug });
    else setErrors({ submit: r.error });
  }

  if (!ready) return <p>{p.common.loading}</p>;
  if (done)
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-navy bg-yellow p-6" role="status">
        {done === "emailSent" ? (
          <>
            <p className="text-2xl font-extrabold">{L.checkEmailTitle}</p>
            <p className="mt-2 text-lg">{L.checkEmail.replace("{email}", email)}</p>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">{L.submitted}</p>
            <Link href={p.dashboardHref} className={`${btn.primary} mt-4`}>{L.dashboardCta ?? "Dashboard"}</Link>
          </>
        )}
      </div>
    );

  const key = STEPS[step];
  const dash = "—";
  const catLabel = d.categoryKey === OTHER ? `${L.categoryOther}: ${d.otherCategory}` : (p.categories.find((c) => c.key === d.categoryKey)?.label ?? dash);
  const hoursText = p.days
    .map((day, i) => {
      const slots = d.hours.filter((h) => h.weekday === i);
      return slots.length ? `${day}: ${slots.map((h) => `${h.opens}–${h.closes}`).join(", ")}` : null;
    })
    .filter(Boolean)
    .join("\n");
  const review: [string, React.ReactNode, number][] = [
    [L.name, d.name || dash, 0],
    [L.category, catLabel, 0],
    ...(d.categoryKey === "hotels" ? ([[L.starRating, d.starRating ? `${"★".repeat(d.starRating)} (${d.starRating})` : L.starRatingNone, 0]] as [string, string, number][]) : []),
    [L.shortDescription, d.shortDescription || dash, 0],
    [L.bestFor, d.bestFor || dash, 0],
    [L.address, d.address || dash, 1],
    [
      L.pinReview,
      d.lat != null && d.lng != null ? (
        <a href={googleMapsUrl(d.lat, d.lng)} target="_blank" rel="noopener" className="underline">{L.pinReviewOpen}</a>
      ) : (
        dash
      ),
      1,
    ],
    [L.phone, d.phone || dash, 2],
    [L.whatsapp, d.whatsapp || dash, 2],
    [L.website, d.website || dash, 2],
    [p.priceLabel, d.priceLevel ? "₸".repeat(d.priceLevel) : dash, 2],
    [L.hoursLead, hoursText || dash, 2],
    [L["steps.plan"], d.plan === "free" ? L.planFree : L.planPaid, 3],
  ];
  const submitError = errors.submit ? (L[`errors.${errors.submit}`] ?? p.authErrors[errors.submit] ?? p.common.error) : null;
  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-bold">{L.step.replace("{n}", String(step + 1)).replace("{total}", String(STEPS.length))}</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-grey" aria-hidden="true">
          <div className="h-full rounded-full bg-navy transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>
      <h2 ref={heading} tabIndex={-1} className="text-3xl outline-none">{L[`steps.${key}`]}</h2>

      <div className="mt-6 space-y-5">
        {key === "basics" && (
          <>
            <div>
              <label className={label} htmlFor="w-name">{L.name}</label>
              <input id="w-name" className={`${field} mt-1`} value={d.name} maxLength={120} onChange={(ev) => set("name", ev.target.value)} />
              {e("name")}
            </div>
            <div>
              <label className={label} htmlFor="w-cat">{L.category}</label>
              <select id="w-cat" className={`${field} mt-1`} value={d.categoryKey} onChange={(ev) => set("categoryKey", ev.target.value)}>
                <option value="">—</option>
                {p.categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                <option value={OTHER}>{L.categoryOther}</option>
              </select>
              {e("category")}
            </div>
            {d.categoryKey === OTHER && (
              <div>
                <label className={label} htmlFor="w-other">{L.otherCategory}</label>
                <input id="w-other" className={`${field} mt-1`} value={d.otherCategory} maxLength={60} placeholder={L.otherCategoryPlaceholder} onChange={(ev) => set("otherCategory", ev.target.value)} />
                <p className={help}>{L.otherCategoryHelp}</p>
                {e("otherCategory")}
              </div>
            )}
            {d.categoryKey === "hotels" && (
              <div>
                <label className={label} htmlFor="w-stars">{L.starRating} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
                <select id="w-stars" className={`${field} mt-1 max-w-xs`} value={d.starRating ?? ""} onChange={(ev) => set("starRating", ev.target.value ? Number(ev.target.value) : null)}>
                  <option value="">{L.starRatingNone}</option>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
                </select>
                <p className={help}>{L.starRatingHelp}</p>
              </div>
            )}
            <div>
              <label className={label} htmlFor="w-desc">{L.shortDescription} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
              <textarea id="w-desc" className={`${field} mt-1`} rows={3} maxLength={300} value={d.shortDescription} onChange={(ev) => set("shortDescription", ev.target.value)} />
              <p className={help}>{L.shortDescriptionHelp} {d.shortDescription.length}/300</p>
              {e("shortDescription")}
            </div>
            <div>
              <label className={label} htmlFor="w-best">{L.bestFor} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
              <input id="w-best" className={`${field} mt-1`} value={d.bestFor} maxLength={120} placeholder={L.bestForPlaceholder} onChange={(ev) => set("bestFor", ev.target.value)} />
            </div>
          </>
        )}

        {key === "location" && (
          <>
            <div>
              <label className={label} htmlFor="w-addr">{L.address}</label>
              <input id="w-addr" className={`${field} mt-1`} value={d.address} maxLength={200} onChange={(ev) => set("address", ev.target.value)} />
              <p className={help}>{L.addressHelp}</p>
              {e("address")}
            </div>
            <div>
              <p className={label}>{L.pin}</p>
              <p className={help}>{L.pinHelp}</p>
              <div className="mt-2">
                <PinPicker
                  center={p.center}
                  value={d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : null}
                  onChange={(v) => setD((x) => ({ ...x, ...v }))}
                  labels={{ hint: L.pinHint, paste: L.pinPaste, pastePlaceholder: L.pinPastePlaceholder, pasteError: L.pinPasteError, set: L.pinSet }}
                />
              </div>
              {e("location")}
            </div>
          </>
        )}

        {key === "contact" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label} htmlFor="w-phone">{L.phone} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
                <input id="w-phone" type="tel" autoComplete="tel" className={`${field} mt-1`} placeholder="+7 7xx xxx xx xx" value={d.phone} onChange={(ev) => set("phone", ev.target.value)} />
                {e("phone")}
              </div>
              <div>
                <label className={label} htmlFor="w-wa">{L.whatsapp} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
                <input id="w-wa" type="tel" className={`${field} mt-1`} placeholder="+7 7xx xxx xx xx" value={d.whatsapp} onChange={(ev) => set("whatsapp", ev.target.value)} />
                <p className={help}>{L.whatsappHelp}</p>
                {e("whatsapp")}
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="w-web">{L.website} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
                <input id="w-web" type="url" className={`${field} mt-1`} placeholder="https://" value={d.website} onChange={(ev) => set("website", ev.target.value)} />
                {e("website")}
              </div>
            </div>
            <div>
              <label className={label} htmlFor="w-price">{p.priceLabel} <span className="font-normal text-navy-300">({p.common.optional})</span></label>
              <select id="w-price" className={`${field} mt-1 max-w-xs`} value={d.priceLevel ?? ""} onChange={(ev) => set("priceLevel", ev.target.value ? Number(ev.target.value) : null)}>
                <option value="">—</option>
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{"₸".repeat(n)}</option>)}
              </select>
            </div>
            <fieldset>
              <legend className={label}>{L.hoursLead}</legend>
              <div className="mt-3">
                <HoursEditor value={d.hours} onChange={(v) => set("hours", v)} days={p.days} labels={{ closedDay: L.closedDay, opens: L.opens, closes: L.closes, addHours: L.addHours }} />
              </div>
            </fieldset>
          </>
        )}

        {key === "plan" && (
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="sr-only">{L["steps.plan"]}</legend>
            {(["paid", "free"] as const).map((plan) => {
              const on = d.plan === plan;
              return (
                <label key={plan} className={`relative cursor-pointer rounded-[var(--radius-card)] border-2 border-navy p-5 transition ${on ? (plan === "paid" ? "bg-navy text-white shadow-[var(--shadow-pop)]" : "bg-yellow") : "bg-white hover:bg-grey"}`}>
                  <input type="radio" name="plan" value={plan} checked={on} onChange={() => set("plan", plan)} className="sr-only" />
                  {plan === "paid" && <span className="absolute -top-3 right-4 rounded-full border-2 border-navy bg-yellow px-3 py-0.5 text-xs font-bold text-navy">{L.planRecommended}</span>}
                  <span className={`block text-xl font-extrabold ${on && plan === "paid" ? "text-yellow" : ""}`}>{plan === "free" ? L.planFree : L.planPaid}</span>
                  <span className="mt-0.5 block text-sm font-semibold">{plan === "free" ? L.planFreeTag : L.planPaidTag}</span>
                  <span className="mt-1 block font-bold">{p.planPrice[plan]}</span>
                  <ul className="mt-4 space-y-2 text-sm">
                    {p.planFeatures[plan].map((f) => (
                      <li key={f} className="flex gap-2">
                        <span aria-hidden="true" className={on && plan === "paid" ? "text-yellow" : ""}>✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <span className={`mt-4 inline-block rounded-full border-2 px-3 py-1 text-sm font-bold ${on ? (plan === "paid" ? "border-yellow text-yellow" : "border-navy") : "border-navy/30 text-navy-300"}`}>
                    {on ? L.planSelected : L.planChoose}
                  </span>
                </label>
              );
            })}
            <p className={`${help} sm:col-span-2`}>{L.planNote}</p>
          </fieldset>
        )}

        {key === "review" && (
          <>
            <p className={help}>{L.reviewLead}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl bg-grey p-5">
              {review.map(([k, v, stepIndex]) => (
                <div key={k} className="contents">
                  <dt className="font-bold">{k}</dt>
                  <dd className="flex min-w-0 items-start justify-between gap-3">
                    <span className="min-w-0 whitespace-pre-line break-words">{v}</span>
                    <button type="button" className="shrink-0 text-sm font-semibold underline" onClick={() => setStep(stepIndex)}>{L.edit}</button>
                  </dd>
                </div>
              ))}
            </dl>
            {Object.entries(errors).filter(([k]) => k !== "submit" && k !== "duplicate").map(([k, v]) => (
              <p key={k} className={errorText} role="alert">{L[`errors.${v}`] ?? v}</p>
            ))}
            {owner.signedIn ? (
              <p className={help}>{L.signedInAs.replace("{email}", owner.email ?? "")}</p>
            ) : (
              <div>
                <label className={label} htmlFor="w-email">{p.emailLabel}</label>
                <input id="w-email" type="email" required autoComplete="email" className={`${field} mt-1`} value={email} onChange={(ev) => setEmail(ev.target.value)} />
                <p className={help}>{L.emailHelp}</p>
              </div>
            )}
            {submitError && (
              <p className={errorText} role="alert">
                {submitError}{" "}
                {errors.duplicate && <Link href={p.claimPrefix + errors.duplicate} className="underline">{L.thisIsMine}</Link>}
              </p>
            )}
            <label className="flex gap-3">
              <input type="checkbox" checked={agree} onChange={(ev) => setAgree(ev.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-navy" />
              <span>{L.agree}</span>
            </label>
            <input ref={hp} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <Turnstile onToken={setToken} />
            <button type="button" className={btn.primary} disabled={busy || !agree || !token || (!owner.signedIn && !email.includes("@"))} onClick={submit}>{busy ? p.common.loading : owner.signedIn ? L.submit : L.submitEmail}</button>
          </>
        )}
      </div>

      <div className="mt-8 flex justify-between border-t-2 border-line pt-6">
        {step > 0 ? <button type="button" className={btn.ghost} onClick={() => setStep(step - 1)}>{p.common.back}</button> : <span />}
        {key !== "review" && <button type="button" className={btn.primary} onClick={next}>{p.common.next}</button>}
      </div>
    </div>
  );
}
