import type { Metadata } from "next";
import Link from "next/link";
import { container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { allNeighbourhoods } from "@/lib/data/neighbourhoods";
import type { MessageKey } from "@/lib/i18n/messages";
import { GUIDES } from "@/lib/nav";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("footer.sitemap"), alternates: await pageAlternates("/sitemap") };
}

/** Human-readable sitemap (the one for search engines is /sitemap.xml). */
export default async function SitemapPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const [cats, nbs] = await Promise.all([categoriesFor(city), allNeighbourhoods(city.slug, locale)]);
  const groups: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: t("sitemap.pages"),
      links: [
        { label: t("nav.home"), href: href("/") },
        { label: t("nav.neighbourhoods"), href: href("/n") },
        { label: t("nav.videos"), href: href("/videos") },
        { label: t("nav.forBusiness"), href: href("/for-business") },
        { label: t("category.addCta"), href: href("/list") },
        { label: t("nav.about"), href: href("/about") },
        { label: t("nav.contact"), href: href("/contact") },
        { label: t("footer.terms"), href: href("/terms") },
        { label: t("footer.privacy"), href: href("/privacy") },
      ],
    },
    { title: t("nav.plan"), links: GUIDES.filter((g) => g.live).map((g) => ({ label: t(g.labelKey), href: href(g.path) })) },
    { title: t("nav.categories"), links: cats.map((c) => ({ label: t(`categories.${c.key}` as MessageKey), href: href(`/c/${c.key}`) })) },
    { title: t("nav.neighbourhoods"), links: [...nbs].sort((a, b) => a.name.localeCompare(b.name, locale)).map((n) => ({ label: n.name, href: href(`/n/${n.slug}`) })) },
  ];
  return (
    <div className={`${container} py-12`}>
      <h1 className="text-5xl">{t("footer.sitemap")}</h1>
      <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="text-2xl">{g.title}</h2>
            <ul className="mt-4 space-y-2">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} prefetch={false} className="underline hover:no-underline">{l.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
