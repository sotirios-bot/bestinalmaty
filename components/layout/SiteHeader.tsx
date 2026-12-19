import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { BUSINESS_CTA, PRIMARY_NAV } from "@/lib/nav";

export async function SiteHeader() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const items = PRIMARY_NAV.filter((i) => i.live);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-navy bg-yellow">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        {t("nav.skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={href("/")} className="group flex items-center gap-2" aria-label={`${city.brandName}, ${t("nav.home")}`}>
          <BrandMark className="h-10 w-8 transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:-translate-y-1" pinFill="var(--color-white)" />
          <span className="text-xl font-extrabold tracking-tight">{city.brandName}</span>
        </Link>

        <div className="ml-auto flex items-center md:order-last">
          <Link href={href("/search")} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-navy/10" aria-label={t("nav.search")} prefetch={false}>
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {items.map((item) => (
            <Link key={item.path} href={href(item.path)} className="rounded-full px-4 py-2 font-semibold hover:bg-navy/10">
              {t(item.labelKey)}
            </Link>
          ))}
          {BUSINESS_CTA.live && (
            <Link href={href(BUSINESS_CTA.path)} className="ml-2 rounded-full bg-navy px-5 py-2 font-bold text-white hover:bg-navy-700">
              {t(BUSINESS_CTA.labelKey)}
            </Link>
          )}
        </nav>

        {/* No-JS mobile menu */}
        <details className="group relative md:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-navy/10 [&::-webkit-details-marker]:hidden">
            <Menu className="h-6 w-6 group-open:hidden" aria-hidden="true" />
            <X className="hidden h-6 w-6 group-open:block" aria-hidden="true" />
            <span className="sr-only">{t("nav.menu")}</span>
          </summary>
          <nav aria-label="Primary mobile" className="absolute right-0 top-14 w-60 rounded-[var(--radius-card)] border-2 border-navy bg-white p-2 shadow-[var(--shadow-pop)]">
            {items.map((item) => (
              <Link key={item.path} href={href(item.path)} className="block rounded-xl px-4 py-3 font-semibold hover:bg-grey">
                {t(item.labelKey)}
              </Link>
            ))}
            {BUSINESS_CTA.live && (
              <Link href={href(BUSINESS_CTA.path)} className="mt-1 block rounded-xl bg-navy px-4 py-3 font-bold text-white">
                {t(BUSINESS_CTA.labelKey)}
              </Link>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
