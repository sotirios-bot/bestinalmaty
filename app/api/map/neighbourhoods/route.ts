import { requestCity } from "@/lib/city/request";
import { neighbourhoodsGeoJSON } from "@/lib/data/neighbourhoods";

/** Simplified neighbourhood polygons with counts and scores, for every map. */
export async function GET() {
  const city = await requestCity();
  const body = await neighbourhoodsGeoJSON(city.slug, city.defaultLocale);
  return new Response(body, {
    headers: { "Content-Type": "application/geo+json", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=86400" },
  });
}
