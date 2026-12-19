import { CITY } from "@/config/cities";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { NeighbourhoodExplorer } from "@/components/listing/NeighbourhoodExplorer";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { listingsInNeighbourhood } from "@/lib/data/listings";
import { categoryCountsIn, neighbourhoodBySlug, neighbourhoodSlugs } from "@/lib/data/neighbourhoods";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, neighbourhoodJsonLd } from "@/lib/seo/jsonld";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels } from "@/lib/ui/labels";
import { slugParams } from "@/lib/ui/static-params";

export async function generateStaticParams() {
  return slugParams(() => neighbourhoodSlugs(CITY.slug));
}

async function load(params: Promise<{ slug: string }>) {
  const [{ slug }, city, locale] = await Promise.all([params, getCity(), getLocale()]);
  return { city, locale, n: await neighbourhoodBySlug(city.slug, locale, slug) };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/n/[slug]">): Promise<Metadata> {
  const [{ n }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!n) return {};
  return { title: n.name, description: n.intro?.slice(0, 160) || t("neighbourhood.metaDescription", { name: n.name }), alternates: { canonical: href(`/n/${n.slug}`) } };
}

export default async function NeighbourhoodPage({ params }: PageProps<"/[locale]/n/[slug]">) {
  const [{ city, locale, n }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!n) notFound();
  const [listings, counts] = await Promise.all([
    listingsInNeighbourhood(city.slug, locale, n.slug),
    categoryCountsIn(city.slug, n.id),
  ]);
  const path = href(`/n/${n.slug}`);
  const byCategory = city.categories.filter((k) => counts[k]).map((k) => ({ key: k, count: counts[k], items: listings.filter((l) => l.categoryKey === k) }));
  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: t("nav.neighbourhoods"), path: href("/n") },
    { name: n.name, path },
  ];

  return (
    <>
      <JsonLd data={neighbourhoodJsonLd(city, n, path, n.intro)} />
      <JsonLd data={breadcrumbs(city, crumbs)} />
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-10 lg:py-14`}>
          <div>
            <Breadcrumbs items={[{ name: crumbs[0].name, href: crumbs[0].path }, { name: crumbs[1].name, href: crumbs[1].path }, { name: n.name }]} />
            <h1 className="mt-4 text-5xl sm:text-6xl">{n.name}</h1>
            {n.districtName && <p className="mt-2 text-lg font-semibold">{t("neighbourhood.inDistrict", { district: t("common.district", { name: n.districtName }) })}</p>}
            {n.intro && <p className="mt-5 max-w-2xl whitespace-pre-line text-lg">{n.intro}</p>}
          </div>
        </div>
      </section>

      <div className={`${container} space-y-14 py-10`}>
        <section aria-labelledby="whats-here">
          <h2 id="whats-here" className="text-3xl">{t("neighbourhood.categoriesTitle")}</h2>
          <div className="mt-5">
            <NeighbourhoodExplorer
              categories={city.categories.map((k) => ({ key: k, label: t(`categories.${k}` as MessageKey), count: counts[k] ?? 0 }))}
              sections={Object.fromEntries(
                byCategory.map((c) => [
                  c.key,
                  <section key={c.key} aria-labelledby={`cat-${c.key}`}>
                    <div className="flex items-end justify-between gap-4">
                      <h3 id={`cat-${c.key}`} className="text-2xl">{t("neighbourhood.best", { category: t(`categories.${c.key}` as MessageKey).toLowerCase(), name: n.name })}</h3>
                    </div>
                    <div className="mt-4">
                      <ListingList>
                        {c.items.map((l) => (
                          <ListingCard key={l.id} card={l} t={t} href={href} />
                        ))}
                      </ListingList>
                    </div>
                  </section>,
                ]),
              )}
              map={{
                config: mapConfig(city),
                labels: mapLabels(t),
                pins: listings.map((l) => ({ slug: l.slug, name: l.name, categoryKey: l.categoryKey, verified: l.verified, lng: l.lng, lat: l.lat })),
                neighbourhoodsUrl: "/api/map/neighbourhoods",
                focus: { bbox: n.bbox, neighbourhoodSlug: n.slug },
                listingPrefix: href("/p/"),
                neighbourhoodPrefix: href("/n/"),
              }}
              labels={{ all: t("neighbourhood.allCategories"), empty: t("neighbourhood.emptyCategory", { name: n.name }), choose: t("neighbourhood.chooseCategory") }}
            />
          </div>
        </section>

      </div>
    </>
  );
}
