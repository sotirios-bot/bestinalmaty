import { indexNowKey } from "@/lib/seo/indexnow";

/** The IndexNow key file: https://<domain>/<INDEXNOW_KEY>.txt (rewritten here in next.config.ts). */
export async function GET(_req: Request, ctx: RouteContext<"/api/indexnow-key/[key]">) {
  const { key } = await ctx.params;
  const want = indexNowKey();
  if (!want || key !== want) return new Response("Not found", { status: 404 });
  return new Response(want, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
