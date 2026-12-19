import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryChips } from "@/components/listing/CategoryChips";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { btn, container } from "@/components/ui/styles";
import { CITIES } from "@/config/cities";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { categoryNeighbourhoodPairs, listingsByCategory, pageIntro } from "@/lib/data/listings";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, faqJsonLd, itemList } from "@/lib/seo/jsonld";
import { categoryCopy } from "@/content";
import { Emphasis, stripEmphasis } from "@/components/ui/Emphasis";
import { voteLabels } from "@/lib/ui/labels";

export async function generateStaticParams({ params }: { params: { city: string } }) {
  const city = CITIES.find((c) => c.slug === params.city);
  return (city?.categories ?? ["hotels"]).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/[city]/[locale]/c/[category]">): Promise<Metadata> {
  const [{ category }, city, t, href] = await Promise.all([params, getCity(), getT(), getHref()]);
  const label = t(`categories.${category}` as MessageKey);
  return {
    title: t("category.metaTitle", { category: label }),
    description: categoryCopy(city.slug, category)?.metaDescription ?? t("category.metaDescription", { category: label.toLowerCase() }),
    alternates: { canonical: href(`/c/${category}`) },
  };
}

export default async function CategoryPage({ params }: PageProps<"/[city]/[locale]/c/[category]">) {
  const [{ category }, city, locale, t, href] = await Promise.all([params, getCity(), getLocale(), getT(), getHref()]);
  const cats = await categoriesFor(city);
  if (!cats.some((c) => c.key === category)) notFound();
  const [list, pairs, intro] = await Promise.all([
    listingsByCategory(city.slug, locale, category),
    categoryNeighbourhoodPairs(city.slug, locale),
    pageIntro(city.slug, locale, category, null),
  ]);
  const label = t(`categories.${category}` as MessageKey);
  const copy = categoryCopy(city.slug, category);
  const areas = pairs.filter((p) => p.categoryKey === category);
  const vl = voteLabels(t);
  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: label, path: href(`/c/${category}`) },
  ];

  return (
    <>
      <JsonLd data={breadcrumbs(city, crumbs)} />
      {copy && <JsonLd data={faqJsonLd(copy.faqs.map((f) => ({ question: f.q, answer: stripEmphasis(f.a) })))} />}
      {list.length > 0 && <JsonLd data={itemList(city, t("category.title", { category: label }), list.slice(0, 50).map((l) => ({ name: l.name, path: href(`/p/${l.slug}`) })))} />}
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-10 sm:py-14`}>
          <Breadcrumbs items={[{ name: crumbs[0].name, href: crumbs[0].path }, { name: label }]} />
          <h1 className="mt-4 text-4xl sm:text-6xl">{t("category.title", { category: label })}</h1>
          <p className="mt-4 max-w-3xl text-xl font-semibold">{copy?.subtitle ?? t("category.lead")}</p>
          {intro && <p className="mt-3 max-w-3xl text-lg">{intro}</p>}
        </div>
      </section>
      <div className={`${container} py-10`}>
        <CategoryChips categories={cats} active={category} t={t} href={href} />
        {areas.length > 0 && (
          <nav className="mt-8" aria-labelledby="areas-title">
            <h2 id="areas-title" className="text-sm font-bold uppercase tracking-widest text-navy-300">{t("category.filterNeighbourhood")}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {areas.map((a) => (
                <li key={a.neighbourhoodSlug}>
                  <Link href={href(`/c/${category}/${a.neighbourhoodSlug}`)} className={btn.small}>
                    {a.neighbourhoodName} <span className="text-navy-300">{a.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="mt-10">
          {list.length ? (
            <ListingList>
              {list.map((l, i) => (
                <ListingCard key={l.id} card={l} rank={i + 1} t={t} href={href} voteLabels={vl} />
              ))}
            </ListingList>
          ) : (
            <div className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-10 text-center">
              <p className="text-lg font-semibold">{t("category.empty")}</p>
              <p className="mt-2 text-navy-300">{t("category.emptyCta")}</p>
              <Link href={href("/for-business")} className={`${btn.primary} mt-5`}>{t("home.businessCta")}</Link>
            </div>
          )}
        </div>

        {copy && (
          <section className="mt-16" aria-labelledby="faq-title">
            <h2 id="faq-title" className="text-3xl sm:text-4xl">{t("category.faqTitle", { category: label })}</h2>
            <dl className="mt-6 grid gap-4 lg:grid-cols-2">
              {copy.faqs.map((f) => (
                <div key={f.q} className="rounded-[var(--radius-card)] border-2 border-navy bg-white p-5">
                  <dt className="text-lg font-extrabold">{f.q}</dt>
                  <dd className="mt-2"><Emphasis text={f.a} /></dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </>
  );
}
