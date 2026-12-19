import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { CompareTable, scoreText } from "@/components/compare/CompareTable";
import { VerifiedBadge } from "@/components/listing/VerifiedBadge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { btn, container, field } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { listingCardsBySlugs, search } from "@/lib/data/listings";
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
  const q = String(sp.q ?? "").trim().slice(0, 80);
  const cards = await listingCardsBySlugs(city.slug, locale, ids);
  const ordered = ids.map((id) => cards.find((c) => c.slug === id)).filter((c) => c !== undefined);
  const link = (list: string[]) => href(`/compare/places${list.length ? `?ids=${list.join(",")}` : ""}`);
  const results = q.length >= 2 && ordered.length < MAX ? (await search(city.slug, locale, q)).listings.filter((l) => !ids.includes(l.slug)).slice(0, 8) : [];

  return (
    <>
      {ordered.length < MAX && (
        <form action={href("/compare/places")} method="get" className="mt-6 flex max-w-xl gap-2" role="search">
          {ordered.length > 0 && <input type="hidden" name="ids" value={ordered.map((c) => c.slug).join(",")} />}
          <label htmlFor="cq" className="sr-only">{t("compare.pickPlaces")}</label>
          <input id="cq" name="q" defaultValue={q} placeholder={t("compare.pickPlaces")} className={field} autoComplete="off" />
          <button className={btn.primary}>{t("nav.search")}</button>
        </form>
      )}
      {results.length > 0 && (
        <ul className="mt-3 max-w-xl divide-y-2 divide-line rounded-2xl border-2 border-navy bg-white">
          {results.map((r) => (
            <li key={r.slug}>
              <Link href={link([...ordered.map((c) => c.slug), r.slug])} className="flex items-center justify-between gap-3 px-4 py-2 hover:bg-grey" prefetch={false}>
                <span>
                  <span className="font-bold">{r.name}</span>{" "}
                  <span className="text-sm text-navy-300">{t(`categories.${r.categoryKey}` as MessageKey)}{r.neighbourhoodName ? ` · ${r.neighbourhoodName}` : ""}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-bold"><Plus className="h-4 w-4" aria-hidden="true" />{t("compare.add")}</span>
              </Link>
            </li>
          ))}
        </ul>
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
