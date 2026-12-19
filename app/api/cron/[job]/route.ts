import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CITIES } from "@/config/cities";
import { tags } from "@/lib/cache-tags";
import { reconcileBeehiiv } from "@/lib/cron/beehiiv";
import { scanFraud } from "@/lib/cron/fraud";
import { indexNowCatchUp } from "@/lib/cron/indexnow";
import { runPlanJobs } from "@/lib/cron/plans";
import { prune } from "@/lib/cron/prune";
import { syncYoutube } from "@/lib/cron/youtube";

export const maxDuration = 300;

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. Schedules live in vercel.json. */
function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

const JOBS: Record<string, (city: (typeof CITIES)[number]) => Promise<unknown>> = {
  "youtube-sync": async (city) => {
    const r = await syncYoutube(city);
    revalidateTag(tags.videos(city.slug), "max");
    return r;
  },
  "beehiiv-reconcile": reconcileBeehiiv,
  plans: async (city) => {
    const r = await runPlanJobs(city);
    revalidateTag(tags.listings(city.slug), "max");
    return r;
  },
  "fraud-scan": (city) => scanFraud(city),
  indexnow: indexNowCatchUp,
};

export async function GET(req: Request, ctx: RouteContext<"/api/cron/[job]">) {
  if (!authorised(req)) return new Response("Unauthorized", { status: 401 });
  const { job } = await ctx.params;
  if (job === "prune") return Response.json({ ok: true, result: await prune() });
  const run = JOBS[job];
  if (!run) return new Response("Unknown job", { status: 404 });
  const results: Record<string, unknown> = {};
  for (const city of CITIES) {
    try {
      results[city.slug] = await run(city);
    } catch (err) {
      console.error(`[cron ${job}] ${city.slug}`, err);
      results[city.slug] = { error: err instanceof Error ? err.message : String(err) };
    }
  }
  return Response.json({ ok: true, job, results });
}
