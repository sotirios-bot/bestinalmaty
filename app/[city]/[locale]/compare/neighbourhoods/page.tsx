import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareTable, scoreText } from "@/components/compare/CompareTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { btn, container, field } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { allNeighbourhoods, categoryCountsIn } from "@/lib/data/neighbourhoods";
import type { MessageKey } from "@/lib/i18n/messages";

const MAX = 4;

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("compare.neighbourhoodsTitle"), description: t("compare.metaDescription"), alternates: { canonical: href("/compare/neighbourhoods") }, robots: { index: false, follow: true } };
}

export default async function CompareNeighbourhoods({ searchParams }: PageProps<"/[city]/[locale]/compare/neighbourhoods">) {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <div className={`${container} py-10`}>
      <Breadcrumbs items={[{ name: t("nav.home"), href: href("/") }, { name: t("nav.neighbourhoods"), href: href("/n") }, { name: t("compare.neighbourhoodsTitle") }]} />
      <h1 className="mt-4 text-4xl sm:text-5xl">{t("compare.neighbourhoodsTitle")}</h1>
      <p className="mt-2 text-lg text-navy-300">{t("compare.lead")}</p>
      <Suspense fallback={<p className="mt-8 text-navy-300">{t("common.loading")}</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const all = await allNeighbourhoods(city.slug, locale);
  const add = typeof sp.add === "string" ? sp.add : "";
  const wanted = [...new Set([...String(sp.slugs ?? "").split(","), add].map((s) => s.trim()).filter(Boolean))].slice(0, MAX);
  const chosen = wanted.map((s) => all.find((n) => n.slug === s)).filter((n) => n !== undefined);
  const counts = await Promise.all(chosen.map((n) => categoryCountsIn(city.slug, n.id)));
  const link = (list: string[]) => href(`/compare/neighbourhoods${list.length ? `?slugs=${list.join(",")}` : ""}`);
  const cats = city.categories.filter((c) => counts.some((m) => (m[c] ?? 0) > 0));

  return (
    <>
      {chosen.length < MAX && all.length > 0 && (
        <form action={href("/compare/neighbourhoods")} method="get" className="mt-6 flex max-w-xl gap-2">
          {chosen.length > 0 && <input type="hidden" name="slugs" value={chosen.map((n) => n.slug).join(",")} />}
          <label htmlFor="nb" className="sr-only">{t("compare.pickNeighbourhoods")}</label>
          <select id="nb" name="add" className={field} defaultValue="">
            <option value="" disabled>{t("compare.pickNeighbourhoods")}</option>
            {all.filter((n) => !chosen.some((c) => c.slug === n.slug)).map((n) => (
              <option key={n.slug} value={n.slug}>{n.name}{n.districtName ? ` (${n.districtName})` : ""}</option>
            ))}
          </select>
          <button className={btn.primary}>{t("compare.add")}</button>
        </form>
      )}
      {chosen.length < 2 && <p className="mt-6 text-navy-300">{t("compare.empty")}</p>}
      {chosen.length > 0 && (
        <CompareTable
          removeLabel={t("compare.remove")}
          rows={[t("compare.rows.score"), t("compare.rows.monthScore"), t("compare.rows.votes"), t("compare.rows.places"), ...cats.map((c) => t(`categories.${c}` as MessageKey))]}
          columns={chosen.map((n, i) => ({
            key: n.slug,
            title: n.name,
            href: href(`/n/${n.slug}`),
            removeHref: link(chosen.filter((o) => o.slug !== n.slug).map((o) => o.slug)),
            cells: [
              <span key="s" className="text-2xl font-extrabold tabular-nums">{scoreText(n.score, n.up + n.down)}</span>,
              <span key="m" className="tabular-nums">{scoreText(n.monthScore, n.monthUp + n.monthDown)}</span>,
              <span key="v" className="tabular-nums">▲ {n.up} · ▼ {n.down}</span>,
              <span key="p" className="tabular-nums">{n.listingCount}</span>,
              ...cats.map((c) => <span key={c} className="tabular-nums">{counts[i][c] ?? 0}</span>),
            ],
          }))}
        />
      )}
    </>
  );
}
