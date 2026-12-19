import { requestCity } from "@/lib/city/request";
import { llmsTxt } from "@/lib/seo/llms";
import { originFor, textResponse } from "@/lib/seo/site";

export async function GET() {
  const city = await requestCity();
  return textResponse(await llmsTxt(city, await originFor(city), false), "text/markdown; charset=utf-8");
}
