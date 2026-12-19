import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimFlow } from "@/components/forms/ClaimFlow";
import { card } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { formatKzPhone } from "@/lib/content/phone";
import { listingBySlug } from "@/lib/data/listings";
import { one } from "@/lib/data/sql";
import { bundle, signInLabels } from "@/lib/ui/labels";
import { PLACEHOLDER } from "@/lib/ui/static-params";
import { sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { tags } from "@/lib/cache-tags";

export async function generateStaticParams() {
  return [{ slug: PLACEHOLDER }];
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("claim.metaTitle"), robots: { index: false } };
}

/** The website is shown only on paid pages, but claims need its domain. */
async function websiteDomain(citySlug: string, slug: string): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.listings(citySlug));
  const r = await one<{ website: string | null }>(sql`SELECT l.website FROM listings l JOIN cities ci ON ci.id = l.city_id AND ci.slug = ${citySlug} WHERE l.slug = ${slug}`);
  try {
    return r?.website ? new URL(r.website).hostname.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

export default async function ClaimPage({ params }: PageProps<"/[city]/[locale]/claim/[slug]">) {
  const [{ slug }, city, locale, t, href] = await Promise.all([params, getCity(), getLocale(), getT(), getHref()]);
  const l = await listingBySlug(city.slug, locale, slug);
  if (!l) notFound();
  const domain = await websiteDomain(city.slug, slug);
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl">{t("claim.title", { name: l.name })}</h1>
      <p className="mt-2 text-navy-300">{l.address}</p>
      <p className="mt-4 text-lg">{t("claim.lead")}</p>
      <div className={`${card} mt-8 p-6 sm:p-8`}>
        {l.claimed ? (
          <p className="font-semibold">{t("claim.alreadyClaimed")}</p>
        ) : (
          <ClaimFlow
            slug={l.slug}
            listingId={l.id}
            domain={domain}
            phone={l.phone ? formatKzPhone(l.phone) : null}
            labels={{ ...bundle(t, "claim"), loading: t("common.loading"), genericError: t("common.error"), dashboard: t("wizard.dashboardCta"), not_found: t("common.error"), already_claimed: t("claim.alreadyClaimed"), invalid_email: t("auth.errors.invalid_email"), rate_limited: t("common.rateLimited"), code_invalid: t("auth.errors.code_invalid"), code_expired: t("auth.errors.code_expired"), code_too_many_attempts: t("auth.errors.code_too_many_attempts") }}
            signIn={signInLabels(t)}
            dashboardHref={href("/dashboard")}
          />
        )}
      </div>
    </div>
  );
}
