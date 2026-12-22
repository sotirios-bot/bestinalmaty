/**
 * Tells Bing (and Yandex, Seznam, Naver, Yep) about every page at once.
 * Run after a deploy that adds or changes many pages:
 *
 *   pnpm indexnow
 *
 * Needs INDEXNOW_KEY (the same value as in Vercel). Reads the live sitemap,
 * so the site must already be deployed. Listing approvals and edits are sent
 * automatically; this is for everything else.
 */
import { CITY } from "@/config/cities";
import { pingIndexNow } from "@/lib/seo/indexnow";

async function main() {
  const sitemap = `https://${CITY.domain}/sitemap.xml`;
  const res = await fetch(sitemap);
  if (!res.ok) throw new Error(`Could not read ${sitemap} (HTTP ${res.status})`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  console.log(`Found ${urls.length} URLs in ${sitemap}`);
  for (let i = 0; i < urls.length; i += 10000) {
    const r = await pingIndexNow(CITY, urls.slice(i, i + 10000), { force: true });
    if (r.skipped) throw new Error(r.skipped);
    // 200 OK or 202 Accepted: received. 403: the key file doesn't match. 422: URLs not on this domain.
    console.log(r.ok ? `✓ Sent ${r.submitted} URLs (HTTP ${r.status})` : `✗ IndexNow answered HTTP ${r.status}`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
