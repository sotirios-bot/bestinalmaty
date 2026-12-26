import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { marked } from "marked";
import { CITY } from "@/config/cities";
import type { Locale } from "@/config/cities/schema";
import { prepareLegal } from "./prepare";

export const LEGAL_DOCS = ["terms", "privacy"] as const;
export type LegalDoc = (typeof LEGAL_DOCS)[number];

/** Date the drafts were last edited; bump when the text changes. */
export const LEGAL_LAST_UPDATED = "2026-12-26";

/** Legal document as HTML. The H1 is returned separately (pages render their own title). */
export async function renderLegal(doc: LegalDoc, citySlug: string, locale: Locale) {
  "use cache";
  cacheLife("days"); // content ships with deploys; this just bounds staleness
  void citySlug;
  const city = CITY;
  const file = path.join(process.cwd(), "content/legal", locale, `${doc}.md`);
  const fallback = path.join(process.cwd(), "content/legal/en", `${doc}.md`);
  const source = await readFile(file, "utf8").catch(() => readFile(fallback, "utf8"));
  const { title, body } = prepareLegal(source, city, `content/legal/${locale}/${doc}.md`);
  const html = await marked.parse(body, { gfm: true });
  // Wide tables scroll sideways on a phone instead of widening the whole page.
  return { title, html: html.replace(/<table>/g, '<div class="overflow-x-auto"><table>').replace(/<\/table>/g, "</table></div>") };
}
