/**
 * Fetches district and microdistrict boundaries from OpenStreetMap (Overpass API,
 * ODbL, attribution required) and writes GeoJSON files named in the city config.
 *
 *   pnpm boundaries:fetch --city almaty
 *
 * Output: districts.geojson (admin_level 9 relations), neighbourhoods.geojson
 * (place=suburb|quarter|neighbourhood polygons) and neighbourhood-points.geojson
 * (the same tags mapped only as points; the importer can turn these into
 * estimated areas). Review the files and commit them; the importer reads them.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { requireCity } from "@/config/cities";
import { toFeature, type OverpassElement } from "@/lib/geo/osm";

const ENDPOINTS = [process.env.OVERPASS_URL, "https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"].filter(Boolean) as string[];

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};

async function overpass(query: string): Promise<OverpassElement[]> {
  let last: unknown;
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(url, { method: "POST", body: new URLSearchParams({ data: query }), headers: { "User-Agent": "best-in-city-boundaries/1.0" } });
      if (!res.ok) throw new Error(`${url}: ${res.status} ${await res.text().then((t) => t.slice(0, 200))}`);
      return ((await res.json()) as { elements: OverpassElement[] }).elements;
    } catch (err) {
      last = err;
      console.warn(`Overpass endpoint failed, trying next: ${err instanceof Error ? err.message : err}`);
    }
  }
  throw last;
}

async function main() {
  const city = requireCity(arg("city") ?? process.env.DEFAULT_CITY ?? "almaty");
  const [w, s, e, n] = city.bounds;
  const bbox = `${s},${w},${n},${e}`;
  console.log(`Fetching boundaries for ${city.name} inside ${bbox}…`);

  const districts = await overpass(`[out:json][timeout:180];relation["boundary"="administrative"]["admin_level"="9"](${bbox});out geom;`);
  const places = await overpass(`[out:json][timeout:180];(relation["place"~"^(suburb|quarter|neighbourhood)$"](${bbox});way["place"~"^(suburb|quarter|neighbourhood)$"](${bbox});node["place"~"^(suburb|quarter|neighbourhood)$"](${bbox}););out geom;`);

  const dFeatures = districts.map((el) => toFeature(el, "district")).filter((f) => f && f.geometry.type === "MultiPolygon");
  const polyFeatures = places.filter((el) => el.type !== "node").map((el) => toFeature(el, el.tags?.place ?? "place")).filter(Boolean);
  const pointFeatures = places.filter((el) => el.type === "node").map((el) => toFeature(el, el.tags?.place ?? "place")).filter(Boolean);

  const write = (path: string, features: unknown[]) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify({ type: "FeatureCollection", attribution: "© OpenStreetMap contributors, ODbL 1.0", features }, null, 1));
    console.log(`✓ ${path}: ${features.length} features`);
  };
  write(city.districtsGeoJSON, dFeatures);
  write(city.neighbourhoodsGeoJSON, polyFeatures);
  write(city.neighbourhoodsGeoJSON.replace(/\.geojson$/, "-points.geojson"), pointFeatures);
  console.log("Next: review the files, then run `pnpm boundaries:import --city " + city.slug + "`.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
