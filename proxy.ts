import { NextResponse, type NextRequest } from "next/server";
import { CITY } from "@/config/cities";
import { decideRoute } from "@/lib/city/routing";

/**
 * Language routing: the public URL is rewritten to the internal
 * `app/[locale]/...` tree (the default language has no prefix), so pages stay
 * statically prerendered and never read request headers.
 */
export function proxy(request: NextRequest) {
  const decision = decideRoute(CITY, request.nextUrl.pathname);
  const url = request.nextUrl.clone();
  url.pathname = decision.pathname;
  if (decision.kind === "redirect") return NextResponse.redirect(url, decision.status);
  const response = NextResponse.rewrite(url);
  // Keep previews and local builds out of search indexes.
  if (process.env.VERCEL_ENV !== "production") response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: [
    // Everything except API routes, Next internals, and files with an extension
    // (robots.txt, sitemap.xml, llms.txt and /brand assets are handled outside the page tree).
    "/((?!api|_next/static|_next/image|brand/|.*\\..*).*)",
  ],
};
