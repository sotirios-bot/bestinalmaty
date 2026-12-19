import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CompareTable, scoreText } from "@/components/compare/CompareTable";
import { VerifiedBadge } from "@/components/listing/VerifiedBadge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SearchBox } from "@/components/forms/SearchBox";
import { container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { listingCardsBySlugs } from "@/lib/data/listings";
import type { MessageKey } from "@/lib/i18n/messages";

const MAX = 4;

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("compare.placesTitle"), description: t("compare.metaDescription"), alternates: { canonical: href("/compare/places") }, robots: { index: false, follow: true } };
}

export default async function ComparePlaces({ searchParams }: PageProps<"/[city]/[locale]/compare/places">) {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ name: t("nav.home"), href: href("/") }, { name: t("compare.placesTitle") }]} />
      <h1 className="mt-4 text-4xl sm:text-5xl">{t("compare.placesTitle")}</h1>
      <p className="mt-2 text-lg text-navy-300">{t("compare.lead")}</p>
      <Suspense fallback={<p className="mt-8 text-navy-300">{t("common.loading")}</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const parseIds = (v: unknown) => [...new Set(String(v ?? "").split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,120}$/.test(s)))].slice(0, MAX);

async function Content({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const ids = parseIds(sp.ids);
  const cards = await listingCardsBySlugs(city.slug, locale, ids);
  const ordered = ids.map((id) => cards.find((c) => c.slug === id)).filter((c) => c !== undefined);
  const link = (list: string[]) => href(`/compare/places${list.length ? `?ids=${list.join(",")}` : ""}`);

  return (
    <>
      {ordered.length < MAX && (
        <div className="mt-6">
          <SearchBox
            categories={(await categoriesFor(city)).map((c) => ({ key: c.key, label: t(`categories.${c.key}` as MessageKey), href: href(`/c/${c.key}`) }))}
            listingPrefix={href("/p/")}
            pickHref={link([...ordered.map((c) => c.slug), "{slug}"]).replace("%7Bslug%7D", "{slug}")}
            exclude={ordered.map((c) => c.slug)}
            labels={{ label: t("compare.pickPlaces"), placeholder: t("compare.pickPlaces"), submit: t("compare.add"), noResults: t("search.noResults", { q: "{q}" }), categories: t("nav.categories"), places: t("search.places") }}
          />
        </div>
      )}
      {ordered.length < 2 && <p className="mt-6 text-navy-300">{t("compare.empty")}</p>}
      {ordered.length > 0 && (
        <CompareTable
          removeLabel={t("compare.remove")}
          rows={[t("compare.rows.category"), t("compare.rows.neighbourhood"), t("compare.rows.score"), t("compare.rows.monthScore"), t("compare.rows.votes"), t("compare.rows.price"), t("compare.rows.verified"), t("compare.rows.videos")]}
          columns={ordered.map((c) => ({
            key: c.slug,
            title: c.name,
            href: href(`/p/${c.slug}`),
            removeHref: link(ordered.filter((o) => o.slug !== c.slug).map((o) => o.slug)),
            cells: [
              <Link key="c" href={href(`/c/${c.categoryKey}`)} className="underline">{t(`categories.${c.categoryKey}` as MessageKey)}</Link>,
              c.neighbourhoodSlug ? <Link key="n" href={href(`/n/${c.neighbourhoodSlug}`)} className="underline">{c.neighbourhoodName}</Link> : "—",
              <span key="s" className="text-2xl font-extrabold tabular-nums">{scoreText(c.score, c.up + c.down)}</span>,
              <span key="m" className="tabular-nums">{scoreText(c.monthScore, c.monthUp + c.monthDown)}</span>,
              <span key="v" className="tabular-nums">▲ {c.up} · ▼ {c.down}</span>,
              c.priceLevel ? "₸".repeat(c.priceLevel) : "—",
              c.verified ? <VerifiedBadge key="vb" label={t("badge.verified")} /> : "—",
              c.hasVideo ? "✓" : "—",
            ],
          }))}
        />
      )}
    </>
  );
}
