/** [west, south, east, north] → EWKT polygon in WGS84. */
export function bboxToEwkt([w, s, e, n]: readonly [number, number, number, number]): string {
  const ring = [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ]
    .map(([x, y]) => `${x} ${y}`)
    .join(", ");
  return `SRID=4326;POLYGON((${ring}))`;
}

/** True if [lng, lat] lies inside the bbox (edges included). */
export function inBbox([lng, lat]: readonly [number, number], [w, s, e, n]: readonly [number, number, number, number]): boolean {
  return lng >= w && lng <= e && lat >= s && lat <= n;
}
