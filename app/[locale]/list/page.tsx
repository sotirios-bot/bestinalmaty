import type { Metadata } from "next";
import { ListingWizard } from "@/components/forms/ListingWizard";
import { card } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import type { MessageKey } from "@/lib/i18n/messages";
import { WEEKDAY_KEYS } from "@/lib/time";
import { bundle, signInLabels } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("wizard.metaTitle"), robots: { index: false } };
}

export default async function ListPage() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const cats = await categoriesFor(city);
  const price = city.paidPriceKZT ? new Intl.NumberFormat("en", { style: "currency", currency: "KZT", maximumFractionDigits: 0 }).format(city.paidPriceKZT) : null;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl sm:text-5xl">{t("wizard.title")}</h1>
      <div className={`${card} mt-8 p-6 sm:p-8`}>
        <ListingWizard
          labels={bundle(t, "wizard")}
          categories={cats.map((c) => ({ key: c.key, label: t(`categories.${c.key}` as MessageKey) }))}
          days={WEEKDAY_KEYS.map((k) => t(`listing.weekdays.${k}` as MessageKey))}
          emailLabel={t("auth.email")}
          authErrors={signInLabels(t).errors}
          center={{ lng: city.map.center[0], lat: city.map.center[1] }}
          planFeatures={{
            free: [1, 2, 3, 4].map((n) => t(`business.free.f${n}` as MessageKey)),
            paid: [1, 2, 3, 4, 5, 6].map((n) => t(`business.paid.f${n}` as MessageKey)),
          }}
          planPrice={{ free: t("business.freePrice"), paid: price ? t("business.paidPrice", { price }) : t("business.paidPriceTbd") }}
          claimPrefix={href("/claim/")}
          dashboardHref={href("/dashboard")}
          priceLabel={t("listing.priceLevel")}
          common={{ back: t("common.back"), next: t("common.next"), loading: t("common.loading"), error: t("common.error"), optional: t("common.optional") }}
        />
      </div>
    </div>
  );
}
