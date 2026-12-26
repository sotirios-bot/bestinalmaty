import type { Metadata } from "next";
import Link from "next/link";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { PageHero } from "@/components/ui/PageHero";
import { btn, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { subscribeUrl } from "@/lib/nav";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("nav.about"), description: t("about.lead"), alternates: await pageAlternates("/about") };
}

export default async function AboutPage() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const subscribe = subscribeUrl(city.social.youtube);
  return (
    <>
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("nav.about") }]} emoji="👋" title={t("about.title")} lead={t("about.lead")}>
        <div className="flex flex-wrap gap-3">
          {subscribe && (
            <a href={subscribe} target="_blank" rel="noopener" className={`${btn.primary} px-6 py-3 text-lg`}>
              <SocialIcon network="youtube" className="h-6 w-6" /> {t("videos.subscribe")}
            </a>
          )}
          <Link href={href("/for-business")} className={`${btn.ghost} px-6 py-3 text-lg`}>{t("nav.forBusiness")}</Link>
        </div>
      </PageHero>
      <article className={`${container} max-w-4xl py-14`}>
        <div className="prose-bia text-lg">
          <p>{t("about.body1")}</p>
          <p>{t("about.body2")}</p>
          <p>
            {/* The company name links to its site, wherever the translation puts it. */}
            {t("about.operator", { entity: "\u0000", address: city.legalEntity.address })
              .split("\u0000")
              .flatMap((part, i) => (i === 0 ? [part] : [<a key={i} href={city.legalEntity.url} target="_blank" rel="noopener" className="whitespace-nowrap">{city.legalEntity.name}</a>, part]))}
          </p>
        </div>
      </article>
    </>
  );
}
