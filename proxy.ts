import { NextResponse, type NextRequest } from "next/server";
import { CITIES } from "@/config/cities";
import { decideRoute } from "@/lib/city/routing";

/**
 * Multi-city routing. The request host picks the city config; the public URL
 * is rewritten to the internal `app/[city]/[locale]/...` tree, so pages stay
 * statically prerendered per city and never read request headers.
 */
export function proxy(request: NextRequest) {
  const isProduction = process.env.VERCEL_ENV === "production";
  const decision = decideRoute(
    CITIES,
    { defaultCity: process.env.DEFAULT_CITY ?? "almaty", isProduction },
    request.headers.get("host"),
    request.nextUrl.pathname,
    request.nextUrl.searchParams,
  );

  if (decision.kind === "not-found") {
    return new NextResponse("Not found", { status: 404 });
  }

  if (decision.kind === "redirect") {
    const url = request.nextUrl.clone();
    url.pathname = decision.pathname;
    return NextResponse.redirect(url, decision.status);
  }

  const url = request.nextUrl.clone();
  url.pathname = decision.pathname;
  const response = NextResponse.rewrite(url);
  // Keep previews and local builds out of search indexes.
  if (!isProduction) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: [
    // Everything except API routes, Next internals, and files with an extension
    // (robots.txt, sitemap.xml, llms.txt and /brand assets are handled outside the city tree).
    "/((?!api|_next/static|_next/image|brand/|.*\\..*).*)",
  ],
};
