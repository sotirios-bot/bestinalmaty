import type { Metadata } from "next";
import { NeighbourhoodCard } from "@/components/listing/NeighbourhoodCard";
import { GoogleMap } from "@/components/map/GoogleMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { districtsWithNeighbourhoods } from "@/lib/data/neighbourhoods";
import { breadcrumbs } from "@/lib/seo/jsonld";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("neighbourhood.indexTitle"), description: t("neighbourhood.indexLead"), alternates: await pageAlternates("/n") };
}

export default async function NeighbourhoodsIndex() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const groups = await districtsWithNeighbourhoods(city.slug, locale);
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
            <GoogleMap
              center={{ lng: city.map.center[0], lat: city.map.center[1] }}
              zoom={12}
              title={t("neighbourhood.indexTitle")}
              openLabel={t("common.open")}
              pins={groups.flatMap((g) => g.items).map((n) => ({ name: n.name, href: href(`/n/${n.slug}`), lat: n.lat, lng: n.lng }))}
            />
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
                <NeighbourhoodCard key={n.id} n={n} t={t} href={href} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
