import type { Metadata } from "next";
import { MapExplorer, type ExplorerLabels } from "@/components/map/MapExplorer";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { mapListings } from "@/lib/data/listings";
import type { MessageKey } from "@/lib/i18n/messages";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("map.title"), description: t("map.metaDescription"), alternates: { canonical: href("/map") } };
}

export default async function MapPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const [pins, cats] = await Promise.all([mapListings(city.slug, locale), categoriesFor(city)]);
  const labels: ExplorerLabels = {
    ...mapLabels(t),
    all: t("map.all"),
    list: t("map.list"),
    mapView: t("map.mapView"),
    results: t("map.results", { n: "{n}" }),
    noWebgl: t("map.noWebgl"),
    legendPaid: t("map.legendPaid"),
    legendVideo: t("map.legendVideo"),
    filters: t("map.filters"),
    categories: Object.fromEntries(cats.map((c) => [c.key, t(`categories.${c.key}` as MessageKey)])),
  };
  return (
    <>
      <h1 className="sr-only">{t("map.title")}</h1>
      <MapExplorer config={mapConfig(city)} pins={pins} categories={cats} labels={labels} listingPrefix={href("/p/")} neighbourhoodPrefix={href("/n/")} />
    </>
  );
}
