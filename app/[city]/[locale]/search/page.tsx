import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MapPin, Search } from "lucide-react";
import { SearchTracker } from "@/components/forms/SearchTracker";
import { CategoryIcon } from "@/components/ui/category-icons";
import { container, field } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { search } from "@/lib/data/listings";
import type { MessageKey } from "@/lib/i18n/messages";

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("search.title"), description: t("search.lead"), alternates: { canonical: href("/search") }, robots: { index: false, follow: true } };
}

export default async function SearchPage({ searchParams }: PageProps<"/[city]/[locale]/search">) {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <div className={`${container} py-10`}>
      <h1 className="text-4xl sm:text-5xl">{t("search.title")}</h1>
      <p className="mt-2 text-lg text-navy-300">{t("search.lead")}</p>
      <form action={href("/search")} method="get" role="search" className="mt-6 flex max-w-2xl gap-2">
        <label htmlFor="q" className="sr-only">{t("search.placeholder")}</label>
        <Suspense fallback={<input id="q" name="q" className={field} placeholder={t("search.placeholder")} />}>
          <QueryInput searchParams={searchParams} placeholder={t("search.placeholder")} />
        </Suspense>
        <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-navy px-5 font-bold text-white">
          <Search className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("nav.search")}</span>
        </button>
      </form>
      <Suspense fallback={<p className="mt-8 text-navy-300">{t("common.loading")}</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function QueryInput({ searchParams, placeholder }: { searchParams: Promise<Record<string, string | string[] | undefined>>; placeholder: string }) {
  const q = String((await searchParams).q ?? "");
  return <input id="q" name="q" defaultValue={q} className={field} placeholder={placeholder} autoComplete="off" />;
}

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const q = String((await searchParams).q ?? "").trim();
  if (!q) return null;
  if (q.length < 2) return <p className="mt-8">{t("search.minLength")}</p>;
  const res = await search(city.slug, locale, q);
  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
      <SearchTracker term={q} />
      {!res.listings.length && !res.neighbourhoods.length && <p className="text-lg">{t("search.noResults", { q })}</p>}
      {res.listings.length > 0 && (
        <section>
          <h2 className="text-2xl">{t("search.places")}</h2>
          <ul className="mt-4 divide-y-2 divide-line rounded-[var(--radius-card)] border-2 border-navy">
            {res.listings.map((l) => {
              return (
                <li key={l.slug}>
                  <Link href={href(`/p/${l.slug}`)} className="flex items-center gap-3 px-4 py-3 hover:bg-grey">
                    <CategoryIcon categoryKey={l.categoryKey} className="h-5 w-5 shrink-0" />
                    <span>
                      <span className="block font-bold">{l.name}</span>
                      <span className="text-sm text-navy-300">
                        {t(`categories.${l.categoryKey}` as MessageKey)}
                        {l.neighbourhoodName && ` · ${l.neighbourhoodName}`}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {res.neighbourhoods.length > 0 && (
        <section>
          <h2 className="text-2xl">{t("search.neighbourhoods")}</h2>
          <ul className="mt-4 space-y-2">
            {res.neighbourhoods.map((n) => (
              <li key={n.slug}>
                <Link href={href(`/n/${n.slug}`)} className="inline-flex items-center gap-2 font-bold underline">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {n.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
