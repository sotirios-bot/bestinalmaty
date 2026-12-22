import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Bot, Check, Code2, LayoutGrid, Search } from "lucide-react";
import { ClaimSearch } from "@/components/forms/ClaimSearch";
import { Emphasis, stripEmphasis } from "@/components/ui/Emphasis";
import { btn, card, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("business.title"), description: stripEmphasis(t("business.metaDescription")), alternates: await pageAlternates("/for-business") };
}

const HOW = [
  { n: 1, Icon: Search },
  { n: 2, Icon: Code2 },
  { n: 3, Icon: Bot },
  { n: 4, Icon: LayoutGrid },
] as const;

export default async function ForBusiness() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const price = city.paidPriceKZT ? new Intl.NumberFormat("en", { style: "currency", currency: "KZT", maximumFractionDigits: 0 }).format(city.paidPriceKZT) : null;
  const features = (k: "free" | "paid", n: number) => Array.from({ length: n }, (_, i) => t(`business.${k}.f${i + 1}` as MessageKey));
  return (
    <>
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-12 sm:py-16`}>
          <h1 className="max-w-3xl text-5xl sm:text-6xl">{t("business.title")}</h1>
          <p className="mt-4 max-w-2xl text-xl font-medium"><Emphasis text={t("business.lead")} /></p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href("/list")} className={btn.primary} prefetch={false}>{t("business.ctaNew")}</Link>
            <a href="#claim" className={btn.ghost}>{t("business.ctaClaim")}</a>
          </div>
        </div>
      </section>
      <div className={`${container} py-14`}>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={`${card} p-6 sm:p-8`}>
            <p className="text-sm font-bold uppercase tracking-widest">{t("business.freeName")}</p>
            <h2 className="mt-1 text-3xl">{t("business.freeTitle")}</h2>
            <p className="mt-1 text-2xl font-extrabold">{t("business.freePrice")}</p>
            <ul className="mt-6 space-y-3">
              {features("free", 4).map((f) => (
                <li key={f} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />{f}</li>
              ))}
            </ul>
            <Link href={href("/list")} className={`${btn.ghost} mt-8`} prefetch={false}>{t("business.ctaNew")}</Link>
          </section>
          <section className="rounded-[var(--radius-card)] border-2 border-navy bg-navy p-6 text-white shadow-[var(--shadow-pop)] sm:p-8 on-navy">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-yellow"><BadgeCheck className="h-5 w-5" aria-hidden="true" /> {t("business.paidName")}</p>
            <h2 className="mt-1 text-3xl text-yellow">{t("business.paidTitle")}</h2>
            <p className="mt-1 text-2xl font-extrabold">{price ? t("business.paidPrice", { price }) : t("business.paidPriceTbd")}</p>
            <ul className="mt-6 space-y-3">
              {features("paid", 6).map((f) => (
                <li key={f} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-yellow" aria-hidden="true" />{f}</li>
              ))}
            </ul>
            <Link href={href("/list")} className={`${btn.yellow} mt-8`} prefetch={false}>{t("business.ctaNew")}</Link>
          </section>
        </div>

        <section className="mt-16" aria-labelledby="how">
          <h2 id="how" className="text-3xl sm:text-4xl">{t("business.howTitle")}</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {HOW.map(({ n, Icon }) => (
              <li key={n} className="flex gap-4 rounded-[var(--radius-card)] border-2 border-navy p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-yellow">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl">{t(`business.how.h${n}Title` as MessageKey)}</h3>
                  <p className="mt-1 text-lg"><Emphasis text={t(`business.how.h${n}Body` as MessageKey)} /></p>
                </div>
              </li>
            ))}
          </ul>
        </section>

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
          <Link href={href("/contact")} className={`${btn.primary} mt-5`}>{t("business.collaborateCta")}</Link>
        </section>
      </div>
    </>
  );
}
