/**
 * Minimal Overpass JSON → GeoJSON conversion for boundary relations and
 * closed ways. Stitches member ways into closed rings (outer/inner).
 */
export type LngLat = [number, number];

export interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
  geometry?: { lat: number; lon: number }[];
  members?: { type: string; role: string; geometry?: { lat: number; lon: number }[] }[];
}

const key = (p: LngLat) => `${p[0].toFixed(7)},${p[1].toFixed(7)}`;
const toLine = (g: { lat: number; lon: number }[]): LngLat[] => g.map((p) => [p.lon, p.lat]);

/** Joins line segments end-to-end into closed rings. Unclosable leftovers are dropped. */
export function stitchRings(lines: LngLat[][]): LngLat[][] {
  const pool = lines.filter((l) => l.length >= 2).map((l) => [...l]);
  const rings: LngLat[][] = [];
  while (pool.length) {
    let ring = pool.shift()!;
    let guard = 0;
    while (key(ring[0]) !== key(ring[ring.length - 1]) && guard++ < 10000) {
      const end = key(ring[ring.length - 1]);
      const i = pool.findIndex((l) => key(l[0]) === end || key(l[l.length - 1]) === end);
      if (i < 0) break;
      const [next] = pool.splice(i, 1);
      ring = ring.concat(key(next[0]) === end ? next.slice(1) : [...next].reverse().slice(1));
    }
    if (ring.length >= 4 && key(ring[0]) === key(ring[ring.length - 1])) rings.push(ring);
  }
  return rings;
}

/** Ray-casting point-in-ring, for assigning inner rings to outers. */
export function pointInRing(p: LngLat, ring: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function elementToMultiPolygon(el: OverpassElement): GeoJSON.MultiPolygon | null {
  if (el.type === "way" && el.geometry) {
    const ring = toLine(el.geometry);
    if (ring.length < 4 || key(ring[0]) !== key(ring[ring.length - 1])) return null;
    return { type: "MultiPolygon", coordinates: [[ring]] };
  }
  if (el.type === "relation" && el.members) {
    const outer = stitchRings(el.members.filter((m) => m.type === "way" && m.role !== "inner" && m.geometry).map((m) => toLine(m.geometry!)));
    const inner = stitchRings(el.members.filter((m) => m.type === "way" && m.role === "inner" && m.geometry).map((m) => toLine(m.geometry!)));
    if (!outer.length) return null;
    const polys: LngLat[][][] = outer.map((o) => [o]);
    for (const h of inner) {
      const host = polys.find((p) => pointInRing(h[0], p[0]));
      if (host) host.push(h);
    }
    return { type: "MultiPolygon", coordinates: polys };
  }
  return null;
}

export interface BoundaryFeatureProps {
  osmId: number;
  osmType: string;
  name: string;
  nameEn: string | null;
  nameRu: string | null;
  nameKk: string | null;
  kind: string;
}

export function toFeature(el: OverpassElement, kind: string): GeoJSON.Feature<GeoJSON.MultiPolygon | GeoJSON.Point, BoundaryFeatureProps> | null {
  const t = el.tags ?? {};
  const name = t.name ?? t["name:ru"] ?? t["name:en"];
  if (!name) return null;
  const props: BoundaryFeatureProps = { osmId: el.id, osmType: el.type, name, nameEn: t["name:en"] ?? null, nameRu: t["name:ru"] ?? null, nameKk: t["name:kk"] ?? null, kind };
  if (el.type === "node" && el.lat != null && el.lon != null) return { type: "Feature", properties: props, geometry: { type: "Point", coordinates: [el.lon, el.lat] } };
  const geom = elementToMultiPolygon(el);
  return geom ? { type: "Feature", properties: props, geometry: geom } : null;
}
