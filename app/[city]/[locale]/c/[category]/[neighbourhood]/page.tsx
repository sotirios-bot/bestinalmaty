import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { btn, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { categoryNeighbourhoodPairs, listingsByCategory, pageIntro } from "@/lib/data/listings";
import { neighbourhoodBySlug } from "@/lib/data/neighbourhoods";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, itemList } from "@/lib/seo/jsonld";
import { voteLabels } from "@/lib/ui/labels";
import { PLACEHOLDER } from "@/lib/ui/static-params";

/** Pages with fewer listings than this exist but are noindex (thin content). */
const MIN_INDEXABLE = 3;

export async function generateStaticParams({ params }: { params: { city: string; category: string } }) {
  const pairs = await categoryNeighbourhoodPairs(params.city, "en", MIN_INDEXABLE);
  const mine = pairs.filter((p) => p.categoryKey === params.category).map((p) => ({ neighbourhood: p.neighbourhoodSlug }));
  return mine.length ? mine : [{ neighbourhood: PLACEHOLDER }];
}

async function load(params: Promise<{ category: string; neighbourhood: string }>) {
  const [{ category, neighbourhood }, city, locale] = await Promise.all([params, getCity(), getLocale()]);
  const [n, list] = await Promise.all([
    neighbourhoodBySlug(city.slug, locale, neighbourhood),
    listingsByCategory(city.slug, locale, category, { neighbourhoodSlug: neighbourhood }),
  ]);
  return { city, locale, category, n, list };
}

export async function generateMetadata({ params }: PageProps<"/[city]/[locale]/c/[category]/[neighbourhood]">): Promise<Metadata> {
  const [{ category, n, list }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!n) return {};
  const label = t(`categories.${category}` as MessageKey);
  return {
    title: t("category.inNeighbourhood", { category: label, neighbourhood: n.name }),
    description: t("category.inNeighbourhoodMeta", { category: label.toLowerCase(), neighbourhood: n.name }),
    alternates: { canonical: href(`/c/${category}/${n.slug}`) },
    robots: list.length < MIN_INDEXABLE ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryNeighbourhoodPage({ params }: PageProps<"/[city]/[locale]/c/[category]/[neighbourhood]">) {
  const [{ city, locale, category, n, list }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  const cats = await categoriesFor(city);
  if (!n || !cats.some((c) => c.key === category)) notFound();
  const intro = await pageIntro(city.slug, locale, category, n.slug);
  const label = t(`categories.${category}` as MessageKey);
  const title = t("category.inNeighbourhood", { category: label, neighbourhood: n.name });
  const vl = voteLabels(t);
  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: label, path: href(`/c/${category}`) },
    { name: n.name, path: href(`/c/${category}/${n.slug}`) },
  ];
  return (
    <>
      <JsonLd data={breadcrumbs(city, crumbs)} />
      {list.length > 0 && <JsonLd data={itemList(city, title, list.map((l) => ({ name: l.name, path: href(`/p/${l.slug}`) })))} />}
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ name: crumbs[0].name, href: crumbs[0].path }, { name: crumbs[1].name, href: crumbs[1].path }, { name: n.name }]} />
          <h1 className="mt-4 text-4xl sm:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg font-medium">{intro ?? t("category.lead")}</p>
          <Link href={href(`/n/${n.slug}`)} className={`${btn.ghost} mt-6`}>{n.name} →</Link>
        </div>
      </section>
      <div className={`${container} py-10`}>
        {list.length < MIN_INDEXABLE && list.length > 0 && <p className="mb-6 text-navy-300">{t("category.thin")}</p>}
        {list.length ? (
          <ListingList>
            {list.map((l, i) => (
              <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} />
            ))}
          </ListingList>
        ) : (
          <p className="text-lg">{t("common.noListings")}</p>
        )}
      </div>
    </>
  );
}
