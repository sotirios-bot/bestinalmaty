import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getT } from "@/lib/city/server";
import { GUIDES } from "@/lib/nav";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("footer.sitemap"), alternates: await pageAlternates("/sitemap") };
}

/** Human-readable sitemap (the one for search engines is /sitemap.xml). */
export default async function SitemapPage() {
  const [t, href] = await Promise.all([getT(), getHref()]);
  const groups: { title: string; links: { label: string; href: string; emoji?: string }[] }[] = [
    { title: t("nav.guides"), links: GUIDES.filter((g) => g.live).map((g) => ({ label: t(g.labelKey), href: href(g.path), emoji: g.emoji })) },
    {
      title: t("sitemap.pages"),
      links: [
        { label: t("nav.home"), href: href("/") },
        { label: t("nav.videos"), href: href("/videos") },
        { label: t("nav.forBusiness"), href: href("/for-business") },
        { label: t("nav.about"), href: href("/about") },
        { label: t("nav.contact"), href: href("/contact") },
        { label: t("footer.terms"), href: href("/terms") },
        { label: t("footer.privacy"), href: href("/privacy") },
      ],
    },
  ];
  return (
    <>
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("footer.sitemap") }]} emoji="🗂️" title={t("footer.sitemap")} />
      <div className={`${container} grid gap-6 py-14 md:grid-cols-2`}>
        {groups.map((g) => (
          <section key={g.title} className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-2xl">{g.title}</h2>
            <ul className="mt-4 space-y-2 text-lg">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} prefetch={false} className="font-semibold underline-offset-4 hover:underline">
                    {l.emoji && <span aria-hidden="true" className="mr-2">{l.emoji}</span>}
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
