/** Google Maps link for a point ("Show on map", directions). */
export function googleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lng}`;
}

type Point = { lat: number; lng: number };

/**
 * Google Maps directions (Maps URLs: no key needed). The start is left out, so
 * Google uses the visitor's location. The destination is a point or, when we
 * have no coordinates, a place name for Google to look up.
 */
export function googleDirectionsUrl(to: Point | string): string {
  const destination = typeof to === "string" ? to : `${to.lat},${to.lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

/**
 * 2GIS directions on the web (2gis.kz/<city>/directions/points/|lng,lat). The
 * start is left empty, so 2GIS starts from the visitor's location; on phones
 * the link opens the 2GIS app when it is installed. Without coordinates, a
 * 2GIS search for the place.
 */
export function twoGisDirectionsUrl(to: Point | string, citySlug = "almaty"): string {
  if (typeof to === "string") return `https://2gis.kz/${citySlug}/search/${encodeURIComponent(to)}`;
  return `https://2gis.kz/${citySlug}/directions/points/%7C${to.lng}%2C${to.lat}`;
}

/** Straight-line distance in metres. */
export function distanceM(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Reads coordinates from a pasted Google Maps link (…@43.25,76.94…, ?q=43.25,76.94, !3d43.25!4d76.94). */
export function coordsFromMapsLink(text: string): { lat: number; lng: number } | null {
  const pats = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i, /^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/];
  for (const p of pats) {
    const m = text.match(p);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
    }
  }
  return null;
}

/** "850 m" / "1.8 km". */
export function formatDistance(m: number, locale = "en"): string {
  if (m < 1000) return new Intl.NumberFormat(locale, { style: "unit", unit: "meter", maximumFractionDigits: 0 }).format(Math.round(m / 10) * 10);
  return new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(m / 1000);
}
