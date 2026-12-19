import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, Eye, MousePointerClick } from "lucide-react";
import { EditListingForm } from "@/components/forms/EditListingForm";
import { SignInPanel } from "@/components/forms/SignInPanel";
import { UpgradeButton } from "@/components/forms/UpgradeButton";
import { PageLoading } from "@/components/ui/PageLoading";
import { btn, card, container } from "@/components/ui/styles";
import { ownerSession } from "@/lib/auth/guards";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";
import { ownerClaims, ownerListingDetail } from "@/lib/listings/owner-detail";
import { ownedListings } from "@/lib/listings/service";
import { WEEKDAY_KEYS } from "@/lib/time";
import { bundle, signInLabels } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("dashboard.title"), robots: { index: false } };
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const session = await ownerSession();
  if (!session) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className={`${card} p-6 sm:p-8`}>
          <h1 className="text-3xl">{t("auth.ownerTitle")}</h1>
          <p className="mt-2 text-navy-300">{t("auth.ownerLead")}</p>
          <div className="mt-6"><SignInPanel labels={signInLabels(t)} next={href("/dashboard")} /></div>
        </div>
      </div>
    );
  }
  const [mine, claims] = await Promise.all([ownedListings(session.person.id), ownerClaims(session.person.id)]);
  const here = mine.filter((l) => l.citySlug === city.slug);
  const details = await Promise.all(here.map((l) => ownerListingDetail(l.id)));
  const dateFmt = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: city.timezone });
  const labels = { ...bundle(t, "dashboard"), ...bundle(t, "wizard"), price: t("listing.priceLevel"), hours: t("listing.hours"), save: t("common.save"), error: t("common.error") };
  const editErrors = { phone_invalid: t("wizard.errors.phone_invalid"), website_invalid: t("wizard.errors.website_invalid"), content_rules: t("wizard.errors.content_rules", { rules: "" }), rate_limited: t("common.rateLimited") };
  const days = WEEKDAY_KEYS.map((k) => t(`listing.weekdays.${k}` as MessageKey));

  return (
    <div className={`${container} py-12`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">{t("dashboard.title")}</h1>
          <p className="mt-2 text-navy-300">{t("dashboard.lead")} · {session.person.email}</p>
        </div>
        <Link href={href("/list")} className={btn.primary} prefetch={false}>{t("dashboard.add")}</Link>
      </div>

      {here.length === 0 && <p className="mt-10 text-lg">{t("dashboard.empty")}</p>}

      <div className="mt-10 space-y-8">
        {here.map((l, i) => {
          const d = details[i];
          const paid = l.tier === "paid" && l.paidUntil && new Date(l.paidUntil) > new Date();
          const badgeUrl = `https://${city.domain}/api/badge/${l.slug}.svg`;
          const pageUrl = `https://${city.domain}/p/${l.slug}`;
          return (
            <section key={l.id} className={`${card} p-6`} aria-labelledby={`l-${l.id}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 id={`l-${l.id}`} className="text-2xl">
                    {["live", "seeded"].includes(l.status) ? <Link href={href(`/p/${l.slug}`)} className="hover:underline">{l.name}</Link> : l.name}
                  </h2>
                  <p className="mt-1 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-grey px-3 py-0.5 font-semibold">{t(`dashboard.status.${l.status}` as MessageKey)}</span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-semibold ${paid ? "bg-navy text-yellow" : "bg-grey"}`}>
                      {paid && <BadgeCheck className="h-4 w-4" aria-hidden="true" />}
                      {paid ? t("dashboard.paidUntil", { date: dateFmt.format(new Date(l.paidUntil!)) }) : t("dashboard.tier.free")}
                    </span>
                    {l.pendingRevision && <span className="rounded-full bg-yellow px-3 py-0.5 font-semibold">{t("dashboard.pendingEdit")}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <span className="text-navy-300">{t("dashboard.stats")}</span>
                  <span className="inline-flex items-center gap-1 font-bold"><Eye className="h-4 w-4" aria-hidden="true" /> {l.views30} <span className="sr-only">{t("dashboard.views")}</span></span>
                  <span className="inline-flex items-center gap-1 font-bold"><MousePointerClick className="h-4 w-4" aria-hidden="true" /> {l.clicks30} <span className="sr-only">{t("dashboard.clicks")}</span></span>
                </div>
              </div>
              {["live", "seeded"].includes(l.status) && (
                <div className="mt-5">
                  <UpgradeButton listingId={l.id} label={paid ? t("dashboard.renew") : t("dashboard.upgrade")} unavailable={t("dashboard.paymentUnavailable")} error={t("common.error")} />
                </div>
              )}
              {paid && (
                <div className="mt-5">
                  <p className="font-bold">{t("dashboard.badge")}</p>
                  <p className="text-sm text-navy-300">{t("dashboard.badgeHelp")}</p>
                  <pre className="mt-2 overflow-x-auto rounded-xl bg-grey p-3 text-xs">{`<a href="${pageUrl}"><img src="${badgeUrl}" alt="${t("badge.verified")}" width="200" height="56"></a>`}</pre>
                </div>
              )}
              {d && (
                <details className="mt-6 border-t-2 border-line pt-4">
                  <summary className="cursor-pointer font-bold">{t("dashboard.edit")}</summary>
                  <div className="mt-5"><EditListingForm listing={d} locale={locale} labels={labels} days={days} errors={editErrors} /></div>
                </details>
              )}
            </section>
          );
        })}
      </div>

      {claims.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl">{t("dashboard.claims")}</h2>
          <ul className="mt-4 divide-y divide-line rounded-xl border-2 border-navy">
            {claims.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
                <span className="font-semibold">{c.listingName}</span>
                <span className="text-sm">{t(`dashboard.claimStatus.${c.status}` as MessageKey)}{c.reason ? ` · ${c.reason}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
