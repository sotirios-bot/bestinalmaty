import type { SourcePlace } from "./match";

/**
 * Official APIs only (no scraping): Google Places API (New) Text Search and
 * the 2GIS Catalog API. Keys come from GOOGLE_PLACES_API_KEY / TWOGIS_API_KEY.
 */

export async function googleTextSearch(query: string, rect: { low: [number, number]; high: [number, number] }, key: string, pageToken?: string): Promise<{ places: SourcePlace[]; next?: string }> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.businessStatus,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,nextPageToken",
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: "ru",
      regionCode: "KZ",
      pageSize: 20,
      ...(pageToken ? { pageToken } : {}),
      locationRestriction: { rectangle: { low: { longitude: rect.low[0], latitude: rect.low[1] }, high: { longitude: rect.high[0], latitude: rect.high[1] } } },
    }),
  });
  if (!res.ok) throw new Error(`Google Places ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as {
    places?: { id: string; displayName?: { text: string }; formattedAddress?: string; location?: { latitude: number; longitude: number }; businessStatus?: string; internationalPhoneNumber?: string; nationalPhoneNumber?: string; websiteUri?: string }[];
    nextPageToken?: string;
  };
  return {
    next: json.nextPageToken,
    places: (json.places ?? [])
      .filter((p) => p.location && p.displayName)
      .map((p) => ({
        id: p.id,
        name: p.displayName!.text,
        address: p.formattedAddress ?? "",
        lat: p.location!.latitude,
        lng: p.location!.longitude,
        phone: p.internationalPhoneNumber ?? p.nationalPhoneNumber ?? null,
        website: p.websiteUri ?? null,
        businessStatus: p.businessStatus ?? null,
      })),
  };
}

/** 2GIS places near a point with a similar name. */
export async function twogisNear(name: string, point: { lat: number; lng: number }, key: string, radiusM = 150): Promise<SourcePlace[]> {
  const u = new URL("https://catalog.api.2gis.com/3.0/items");
  u.searchParams.set("q", name);
  u.searchParams.set("point", `${point.lng},${point.lat}`);
  u.searchParams.set("radius", String(radiusM));
  u.searchParams.set("type", "branch");
  u.searchParams.set("fields", "items.point,items.address,items.full_address_name,items.contact_groups");
  u.searchParams.set("page_size", "10");
  u.searchParams.set("key", key);
  const res = await fetch(u);
  if (!res.ok) throw new Error(`2GIS ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as { result?: { items?: { id: string; name: string; address_name?: string; full_address_name?: string; point?: { lat: number; lon: number } }[] } };
  return (json.result?.items ?? [])
    .filter((i) => i.point)
    .map((i) => ({ id: i.id, name: i.name, address: i.full_address_name ?? i.address_name ?? "", lat: i.point!.lat, lng: i.point!.lon }));
}

/** Search phrases per category (Russian first: that's how places are named locally). */
export const CATEGORY_QUERIES: Record<string, string[]> = {
  hotels: ["гостиница", "отель", "hotel"],
  hostels: ["хостел", "hostel"],
  cafes: ["кофейня", "кафе", "coffee"],
  restaurants: ["ресторан", "restaurant"],
  malls: ["торговый центр", "shopping mall"],
  coworking: ["коворкинг", "coworking"],
  nightlife: ["караоке", "кальянная", "lounge"],
  mountain: ["горнолыжный курорт", "ski resort", "горный курорт"],
  spa: ["спа", "баня", "сауна"],
  attractions: ["музей", "парк", "достопримечательность", "museum"],
};

/** Splits the city's bounds into a grid, since each text search returns at most 60 places. */
export function grid(bounds: [number, number, number, number], n: number): { low: [number, number]; high: [number, number] }[] {
  const [w, s, e, nn] = bounds;
  const dx = (e - w) / n;
  const dy = (nn - s) / n;
  const out: { low: [number, number]; high: [number, number] }[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push({ low: [w + i * dx, s + j * dy], high: [w + (i + 1) * dx, s + (j + 1) * dy] });
  return out;
}
