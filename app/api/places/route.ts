import type { NextRequest } from "next/server";
import { CITY } from "@/config/cities";
import { searchIndex } from "@/lib/data/listings";

/**
 * Light index of every public place (name, category, neighbourhood) for the
 * search box. Loaded once when the box is first used, then filtered in the
 * browser, so suggestions appear as you type with no request per keystroke.
 */
export async function GET(req: NextRequest) {
  const asked = req.nextUrl.searchParams.get("locale") ?? "";
  const locale = (CITY.locales as readonly string[]).includes(asked) ? asked : CITY.defaultLocale;
  const places = await searchIndex(CITY.slug, locale).catch(() => []);
  return Response.json(places, { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } });
}
