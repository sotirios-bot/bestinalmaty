import { CITY } from "@/config/cities";
import { llmsTxt } from "@/lib/seo/llms";
import { originFor, textResponse } from "@/lib/seo/site";

export async function GET() {
  return textResponse(await llmsTxt(CITY, await originFor(CITY)), "text/markdown; charset=utf-8");
}
