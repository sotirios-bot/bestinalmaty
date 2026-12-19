"use client";

import { useState } from "react";
import { submitEditAction, type ListingEdit } from "@/app/actions/listing";
import { btn, errorText, field, help, label } from "@/components/ui/styles";
import type { OwnerListingDetail } from "@/lib/listings/owner-detail";
import { HoursEditor, type Slot } from "./HoursEditor";

const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** Owner edits: free fields always, paid profile fields always editable (shown publicly only while Verified). */
export function EditListingForm({ listing, locale, labels, days, errors }: { listing: OwnerListingDetail; locale: string; labels: Record<string, string>; days: string[]; errors: Record<string, string> }) {
  const L = labels;
  const tx = (v: Record<string, string> | null | undefined) => v?.[locale] ?? v?.en ?? "";
  const [hours, setHours] = useState<Slot[]>(listing.hours);
  const [faqs, setFaqs] = useState(listing.faqs.map((f) => ({ question: tx(f.question), answer: tx(f.answer) })));
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const ai = listing.aiProfile ?? {};

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "");
    const priceExamples = g("aiPriceExamples")
      .split("\n")
      .map((line) => line.split("="))
      .filter((p) => p.length === 2 && p[0].trim() && Number(p[1].replace(/\D/g, "")))
      .map(([item, price]) => ({ item: item.trim().slice(0, 80), priceKZT: Number(price.replace(/\D/g, "")) }))
      .slice(0, 10);
    const edit: ListingEdit = {
      shortDescription: g("shortDescription"),
      phone: g("phone"),
      website: g("website"),
      priceLevel: g("priceLevel") ? Number(g("priceLevel")) : null,
      hours,
      logoUrl: g("logoUrl"),
      longDescription: g("longDescription"),
      whatsapp: g("whatsapp"),
      socials: { instagram: g("instagram"), tiktok: g("tiktok"), facebook: g("facebook"), youtube: g("youtube") },
      amenities: list(g("amenities")),
      faqs,
      aiProfile: {
        oneLiner: g("aiOneLiner").slice(0, 200),
        whoFor: g("aiWhoFor").slice(0, 300),
        different: g("aiDifferent").slice(0, 300),
        signatureItems: list(g("aiSignatureItems")).slice(0, 10),
        languages: list(g("aiLanguages")).slice(0, 10),
        paymentMethods: list(g("aiPaymentMethods")).slice(0, 10),
        priceExamples,
      },
    };
    setState("busy");
    setError(null);
    const r = await submitEditAction(listing.id, edit).catch(() => ({ ok: false as const, error: "x" }));
    if (r.ok) setState("saved");
    else {
      setState("idle");
      setError(errors[r.error] ?? L.error);
    }
  }

  const input = (name: string, lab: string, def: string | null | undefined, type = "text") => (
    <div>
      <label className={label} htmlFor={`${listing.id}-${name}`}>{lab}</label>
      <input id={`${listing.id}-${name}`} name={name} type={type} defaultValue={def ?? ""} className={`${field} mt-1`} />
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label className={label} htmlFor={`${listing.id}-sd`}>{L.shortDescription}</label>
        <textarea id={`${listing.id}-sd`} name="shortDescription" maxLength={300} rows={3} defaultValue={tx(listing.shortDescription)} className={`${field} mt-1`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {input("phone", L.phone, listing.phone, "tel")}
        {input("website", L.website, listing.website, "url")}
        <div>
          <label className={label} htmlFor={`${listing.id}-pl`}>{L.price}</label>
          <select id={`${listing.id}-pl`} name="priceLevel" defaultValue={listing.priceLevel ?? ""} className={`${field} mt-1`}>
            <option value="">—</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{"₸".repeat(n)}</option>)}
          </select>
        </div>
      </div>
      <fieldset>
        <legend className={label}>{L.hours}</legend>
        <div className="mt-2"><HoursEditor value={hours} onChange={setHours} days={days} labels={{ closedDay: L.closedDay, opens: L.opens, closes: L.closes, addHours: L.addHours }} /></div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border-2 border-navy p-4">
        <legend className="px-2 font-extrabold">{L.paidFields}</legend>
        {input("logoUrl", L.logoUrl, listing.logoUrl, "url")}
        <div>
          <label className={label} htmlFor={`${listing.id}-ld`}>{L.longDescription}</label>
          <textarea id={`${listing.id}-ld`} name="longDescription" rows={6} maxLength={3000} defaultValue={tx(listing.longDescription)} className={`${field} mt-1`} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {input("whatsapp", L.whatsapp, listing.whatsapp, "tel")}
          {input("instagram", L.instagram, listing.socials?.instagram, "url")}
          {input("tiktok", L.tiktok, listing.socials?.tiktok, "url")}
          {input("facebook", L.facebook, listing.socials?.facebook, "url")}
          {input("youtube", L.youtube, listing.socials?.youtube, "url")}
        </div>
        {input("amenities", L.amenities, (listing.amenities ?? []).join(", "))}
        <div>
          <p className={label}>{L.faqs}</p>
          {faqs.map((f, i) => (
            <div key={i} className="mt-2 grid gap-2 sm:grid-cols-2">
              <input aria-label={`${L.question} ${i + 1}`} placeholder={L.question} value={f.question} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} className={field} />
              <input aria-label={`${L.answer} ${i + 1}`} placeholder={L.answer} value={f.answer} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} className={field} />
            </div>
          ))}
          {faqs.length < 6 && <button type="button" className="mt-2 text-sm font-semibold underline" onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}>+ {L.question}</button>}
        </div>
        <fieldset className="space-y-3">
          <legend className="font-bold">{L.aiProfile}</legend>
          {input("aiOneLiner", L.aiOneLiner, ai.oneLiner)}
          {input("aiWhoFor", L.aiWhoFor, ai.whoFor)}
          {input("aiDifferent", L.aiDifferent, ai.different)}
          {input("aiSignatureItems", L.aiSignatureItems, (ai.signatureItems ?? []).join(", "))}
          {input("aiLanguages", L.aiLanguages, (ai.languages ?? []).join(", "))}
          {input("aiPaymentMethods", L.aiPaymentMethods, (ai.paymentMethods ?? []).join(", "))}
          <div>
            <label className={label} htmlFor={`${listing.id}-pe`}>{L.aiPriceExamples}</label>
            <textarea id={`${listing.id}-pe`} name="aiPriceExamples" rows={3} defaultValue={(ai.priceExamples ?? []).map((p) => `${p.item} = ${p.priceKZT}`).join("\n")} className={`${field} mt-1`} />
            <p className={help}>Cappuccino = 1500</p>
          </div>
        </fieldset>
      </fieldset>
      {error && <p className={errorText} role="alert">{error}</p>}
      {state === "saved" && <p className="font-semibold" role="status">{L.editSaved}</p>}
      <button type="submit" className={btn.primary} disabled={state === "busy"}>{L.save}</button>
    </form>
  );
}
