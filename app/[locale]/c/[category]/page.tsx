import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryChips } from "@/components/listing/CategoryChips";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { btn, container } from "@/components/ui/styles";
import { CITY } from "@/config/cities";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { listingsByCategory } from "@/lib/data/listings";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, faqJsonLd, itemList } from "@/lib/seo/jsonld";
import { categoryCopy } from "@/content";
import { Emphasis, stripEmphasis } from "@/components/ui/Emphasis";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateStaticParams() {
  return CITY.categories.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/c/[category]">): Promise<Metadata> {
  const [{ category }, city, locale, t] = await Promise.all([params, getCity(), getLocale(), getT()]);
  const label = t(`categories.${category}` as MessageKey);
  return {
    title: t("category.metaTitle", { category: label }),
    description: categoryCopy(city.slug, category, locale)?.metaDescription ?? t("category.metaDescription", { category: label.toLowerCase() }),
    alternates: await pageAlternates(`/c/${category}`),
  };
}

export default async function CategoryPage({ params }: PageProps<"/[locale]/c/[category]">) {
  const [{ category }, city, locale, t, href] = await Promise.all([params, getCity(), getLocale(), getT(), getHref()]);
  const cats = await categoriesFor(city);
  if (!cats.some((c) => c.key === category)) notFound();
  const list = await listingsByCategory(city.slug, locale, category);
  const label = t(`categories.${category}` as MessageKey);
  const copy = categoryCopy(city.slug, category, locale);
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
        </div>
      </section>
      <div className={`${container} py-10`}>
        <CategoryChips categories={cats} active={category} t={t} href={href} />
        <div className="mt-10">
          {list.length ? (
            <ListingList>
              {list.map((l) => (
                <ListingCard key={l.id} card={l} t={t} href={href} />
              ))}
            </ListingList>
          ) : (
            <div className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-10 text-center">
              <p className="text-lg font-semibold">{t("category.empty")}</p>
              <p className="mt-2 text-navy-300">{t("category.emptyCta")}</p>
              <Link href={href("/list")} className={`${btn.primary} mt-5`} prefetch={false}>{t("category.addCta")}</Link>
            </div>
          )}
        </div>

        {list.length > 0 && (
          <section className="mt-10 flex flex-col items-start gap-4 rounded-[var(--radius-card)] border-2 border-navy bg-yellow p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl">{t("category.addTitle", { category: label.toLowerCase() })}</h2>
              <p className="mt-1">{t("category.addBody")}</p>
            </div>
            <Link href={href("/list")} className={`${btn.primary} shrink-0`} prefetch={false}>{t("category.addCta")}</Link>
          </section>
        )}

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
