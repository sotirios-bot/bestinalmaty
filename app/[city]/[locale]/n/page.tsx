import type { Metadata } from "next";
import { NeighbourhoodCard } from "@/components/listing/NeighbourhoodCard";
import { CityMap } from "@/components/map/CityMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { districtsWithNeighbourhoods } from "@/lib/data/neighbourhoods";
import { breadcrumbs } from "@/lib/seo/jsonld";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels, voteLabels } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("neighbourhood.indexTitle"), description: t("neighbourhood.indexLead"), alternates: { canonical: href("/n") } };
}

export default async function NeighbourhoodsIndex() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const groups = await districtsWithNeighbourhoods(city.slug, locale);
  const vl = voteLabels(t);
  return (
    <>
      <JsonLd data={breadcrumbs(city, [{ name: t("common.breadcrumbHome"), path: href("/") }, { name: t("nav.neighbourhoods"), path: href("/n") }])} />
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} grid gap-8 py-10 lg:grid-cols-2 lg:py-14`}>
          <div>
            <h1 className="text-4xl sm:text-6xl">{t("neighbourhood.indexTitle")}</h1>
            <p className="mt-4 max-w-xl text-lg font-medium">{t("neighbourhood.indexLead")}</p>
          </div>
          <div className="h-72 overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-white lg:h-80">
            <CityMap config={mapConfig(city)} mode="hero" labels={mapLabels(t)} pins={[]} neighbourhoodsUrl="/api/map/neighbourhoods" listingPrefix={href("/p/")} neighbourhoodPrefix={href("/n/")} />
          </div>
        </div>
      </section>
      <div className={`${container} space-y-12 py-10`}>
        {groups.length === 0 && <p className="text-lg">{t("neighbourhood.empty")}</p>}
        {groups.map((g) => (
          <section key={g.slug ?? "_"} aria-labelledby={`d-${g.slug ?? "other"}`}>
            <h2 id={`d-${g.slug ?? "other"}`} className="text-3xl">{g.name ? t("common.district", { name: g.name }) : t("common.otherArea")}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((n) => (
                <NeighbourhoodCard key={n.id} n={n} t={t} href={href} voteLabels={vl} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
