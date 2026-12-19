import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CITY } from "@/config/cities";
import { tags } from "@/lib/cache-tags";
import { syncYoutube } from "@/lib/cron/youtube";

export const maxDuration = 300;

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. The schedule lives in vercel.json. */
function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** The only background job: pull new videos from the YouTube channel. */
export async function GET(req: Request, ctx: RouteContext<"/api/cron/[job]">) {
  if (!authorised(req)) return new Response("Unauthorized", { status: 401 });
  const { job } = await ctx.params;
  if (job !== "youtube-sync") return new Response("Unknown job", { status: 404 });
  try {
    const result = await syncYoutube(CITY);
    revalidateTag(tags.videos(CITY.slug), "max");
    return Response.json({ ok: true, job, result });
  } catch (err) {
    console.error(`[cron ${job}]`, err);
    return Response.json({ ok: false, job, error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
