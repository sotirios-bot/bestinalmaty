import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { NeighbourhoodCard } from "@/components/listing/NeighbourhoodCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { Tabs } from "@/components/ui/Tabs";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { topListings, trendingListings } from "@/lib/data/listings";
import { topNeighbourhoods, trendingNeighbourhoods } from "@/lib/data/neighbourhoods";
import type { MessageKey } from "@/lib/i18n/messages";
import { itemList } from "@/lib/seo/jsonld";
import { voteLabels } from "@/lib/ui/labels";

const TRENDING_MIN_VOTES = 5;

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("leaderboards.title"), description: t("leaderboards.metaDescription"), alternates: { canonical: href("/leaderboards") } };
}

export default async function Leaderboards() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const cats = await categoriesFor(city);
  const [allTime, month, nbAll, nbMonth, perCategory] = await Promise.all([
    topListings(city.slug, locale, { limit: 25 }),
    trendingListings(city.slug, locale, { limit: 25, minVotes: TRENDING_MIN_VOTES }),
    topNeighbourhoods(city.slug, locale, 25),
    trendingNeighbourhoods(city.slug, locale, 25, TRENDING_MIN_VOTES),
    Promise.all(cats.map(async (c) => ({ key: c.key, items: await topListings(city.slug, locale, { categoryKey: c.key, limit: 5 }) }))),
  ]);
  const vl = voteLabels(t);
  const empty = <p className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-8 text-center text-lg font-semibold">{t("leaderboards.empty")}</p>;

  return (
    <>
      {allTime.length > 0 && <JsonLd data={itemList(city, t("leaderboards.title"), allTime.map((l) => ({ name: l.name, path: href(`/p/${l.slug}`) })))} />}
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-10 sm:py-14`}>
          <h1 className="text-5xl sm:text-6xl">{t("leaderboards.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg font-medium">{t("leaderboards.lead")}</p>
          <p className="mt-2 max-w-2xl text-sm">{t("common.scoreExplain")}</p>
        </div>
      </section>
      <div className={`${container} py-10`}>
        <Tabs labels={[t("leaderboards.month"), t("leaderboards.allTime"), t("leaderboards.neighbourhoods")]}>
          <section aria-label={t("leaderboards.month")}>
            <p className="mb-4 text-sm text-navy-300">{t("leaderboards.minVotes", { n: TRENDING_MIN_VOTES })}</p>
            {month.length ? (
              <ListingList>
                {month.map((l, i) => <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} scoreField="monthScore" />)}
              </ListingList>
            ) : empty}
          </section>
          <section aria-label={t("leaderboards.allTime")} className="space-y-12">
            {allTime.length ? (
              <ListingList>
                {allTime.map((l, i) => <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} />)}
              </ListingList>
            ) : empty}
            {perCategory.filter((c) => c.items.length).map((c) => (
              <div key={c.key}>
                <div className="flex items-end justify-between">
                  <h2 className="text-2xl">{t(`categories.${c.key}` as MessageKey)}</h2>
                  <Link href={href(`/c/${c.key}`)} className="font-bold underline">{t("home.seeAll")}</Link>
                </div>
                <div className="mt-4">
                  <ListingList>
                    {c.items.map((l, i) => <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} />)}
                  </ListingList>
                </div>
              </div>
            ))}
          </section>
          <section aria-label={t("leaderboards.neighbourhoods")} className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl">{t("leaderboards.month")}</h2>
              <ul className="mt-4 grid gap-4">{nbMonth.length ? nbMonth.map((n, i) => <NeighbourhoodCard key={n.id} n={n} rank={i + 1} t={t} href={href} voteLabels={vl} scoreField="monthScore" />) : empty}</ul>
            </div>
            <div>
              <h2 className="text-2xl">{t("leaderboards.allTime")}</h2>
              <ul className="mt-4 grid gap-4">{nbAll.length ? nbAll.map((n, i) => <NeighbourhoodCard key={n.id} n={n} rank={i + 1} t={t} href={href} voteLabels={vl} />) : empty}</ul>
            </div>
          </section>
        </Tabs>
      </div>
    </>
  );
}
