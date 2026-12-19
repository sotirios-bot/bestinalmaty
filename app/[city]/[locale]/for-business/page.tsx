import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Check, Scale, ShieldCheck } from "lucide-react";
import { ClaimSearch } from "@/components/forms/ClaimSearch";
import { btn, card, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("business.title"), description: t("business.metaDescription"), alternates: { canonical: href("/for-business") } };
}

export default async function ForBusiness() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const price = city.paidPriceKZT ? new Intl.NumberFormat("en", { style: "currency", currency: "KZT", maximumFractionDigits: 0 }).format(city.paidPriceKZT) : null;
  const features = (k: "free" | "paid", n: number) => Array.from({ length: n }, (_, i) => t(`business.${k}.f${i + 1}` as MessageKey));
  return (
    <>
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-12 sm:py-16`}>
          <h1 className="max-w-3xl text-5xl sm:text-6xl">{t("business.title")}</h1>
          <p className="mt-4 max-w-2xl text-xl font-medium">{t("business.lead")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href("/list")} className={btn.primary} prefetch={false}>{t("business.ctaNew")}</Link>
            <a href="#claim" className={btn.ghost}>{t("business.ctaClaim")}</a>
          </div>
        </div>
      </section>
      <div className={`${container} py-14`}>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={`${card} p-6 sm:p-8`}>
            <h2 className="text-3xl">{t("business.freeTitle")}</h2>
            <p className="mt-1 text-2xl font-extrabold">{t("business.freePrice")}</p>
            <ul className="mt-6 space-y-3">
              {features("free", 4).map((f) => (
                <li key={f} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />{f}</li>
              ))}
            </ul>
          </section>
          <section className="rounded-[var(--radius-card)] border-2 border-navy bg-navy p-6 text-white shadow-[var(--shadow-pop)] sm:p-8 on-navy">
            <h2 className="flex items-center gap-2 text-3xl text-yellow"><BadgeCheck className="h-7 w-7" aria-hidden="true" /> {t("business.paidTitle")}</h2>
            <p className="mt-1 text-2xl font-extrabold">{price ? t("business.paidPrice", { price }) : t("business.paidPriceTbd")}</p>
            <ul className="mt-6 space-y-3">
              {features("paid", 6).map((f) => (
                <li key={f} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-yellow" aria-hidden="true" />{f}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="flex gap-4">
            <Scale className="h-8 w-8 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-2xl">{t("business.fairTitle")}</h2>
              <p className="mt-1 text-navy-300">{t("business.fairBody")}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <ShieldCheck className="h-8 w-8 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-2xl">{t("business.rulesTitle")}</h2>
              <p className="mt-1 text-navy-300">{t("business.rulesBody")}</p>
            </div>
          </div>
        </div>

        <section id="claim" className={`${card} mt-14 scroll-mt-24 p-6 sm:p-8`}>
          <h2 className="text-3xl">{t("business.claimSearch")}</h2>
          <p className="mt-1 text-navy-300">{t("business.claimSearchHelp")}</p>
          <div className="mt-5">
            <ClaimSearch claimPrefix={href("/claim/")} placeholder={t("search.placeholder")} claimLabel={t("listing.claimCta")} claimedLabel={t("common.claimed")} noneLabel={t("business.claimNone")} addLabel={t("business.ctaNew")} addHref={href("/list")} />
          </div>
        </section>

        <section className="mt-14 rounded-[var(--radius-card)] bg-yellow p-6 sm:p-8">
          <h2 className="text-3xl">{t("business.collaborateTitle")}</h2>
          <p className="mt-2 max-w-2xl">{t("business.collaborateBody")}</p>
          <Link href={href("/collaborate")} className={`${btn.primary} mt-5`}>{t("business.collaborateCta")}</Link>
        </section>
      </div>
    </>
  );
}
