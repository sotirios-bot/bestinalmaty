import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { CategoryIcon } from "@/components/ui/category-icons";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import type { MessageKey } from "@/lib/i18n/messages";
import { BUSINESS_CTA, PRIMARY_NAV } from "@/lib/nav";

export async function SiteHeader() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const items = PRIMARY_NAV.filter((i) => i.live);
  const socials = (["youtube", "tiktok"] as const).flatMap((k) => (city.social[k] ? [{ key: k, url: city.social[k]!, label: t(`social.${k}` as MessageKey) }] : []));
  const cats = (await categoriesFor(city)).map((c) => ({ key: c.key, label: t(`categories.${c.key}` as MessageKey), href: href(`/c/${c.key}`) }));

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

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {cats.length > 0 && (
            <div className="group relative">
              <button type="button" aria-haspopup="true" className="inline-flex items-center gap-1 rounded-full px-4 py-2 font-semibold hover:bg-navy/10 group-focus-within:bg-navy/10">
                {t("nav.categories")} <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
              </button>
              {/* Opens on hover and on keyboard focus; no script needed. */}
              <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <ul className="grid w-[30rem] grid-cols-2 gap-1 rounded-[var(--radius-card)] border-2 border-navy bg-white p-2 shadow-[var(--shadow-pop)]">
                  {cats.map((c) => (
                    <li key={c.key}>
                      <Link href={c.href} className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold hover:bg-yellow focus:bg-yellow">
                        <CategoryIcon categoryKey={c.key} className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          {items.map((item) => (
            <Link key={item.path} href={href(item.path)} className="rounded-full px-4 py-2 font-semibold hover:bg-navy/10">
              {t(item.labelKey)}
            </Link>
          ))}
          {socials.map((s) => (
            <a key={s.key} href={s.url} target="_blank" rel="noopener" aria-label={s.label} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-navy/10">
              <SocialIcon network={s.key} className="h-5 w-5" />
            </a>
          ))}
          {BUSINESS_CTA.live && (
            <Link href={href(BUSINESS_CTA.path)} className="ml-2 rounded-full bg-navy px-5 py-2 font-bold text-white hover:bg-navy-700">
              {t(BUSINESS_CTA.labelKey)}
            </Link>
          )}
        </nav>

        {/* No-JS mobile menu */}
        <details className="group relative ml-auto md:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-navy/10 [&::-webkit-details-marker]:hidden">
            <Menu className="h-6 w-6 group-open:hidden" aria-hidden="true" />
            <X className="hidden h-6 w-6 group-open:block" aria-hidden="true" />
            <span className="sr-only">{t("nav.menu")}</span>
          </summary>
          <nav aria-label="Primary mobile" className="absolute right-0 top-14 max-h-[80dvh] w-72 overflow-auto rounded-[var(--radius-card)] border-2 border-navy bg-white p-2 shadow-[var(--shadow-pop)]">
            {cats.length > 0 && (
              <details className="group/cats">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 font-semibold hover:bg-grey [&::-webkit-details-marker]:hidden">
                  {t("nav.categories")} <ChevronDown className="h-4 w-4 group-open/cats:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mb-1 ml-3 border-l-2 border-line pl-2">
                  {cats.map((c) => (
                    <li key={c.key}>
                      <Link href={c.href} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-grey">
                        <CategoryIcon categoryKey={c.key} className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {items.map((item) => (
              <Link key={item.path} href={href(item.path)} className="block rounded-xl px-4 py-3 font-semibold hover:bg-grey">
                {t(item.labelKey)}
              </Link>
            ))}
            {socials.length > 0 && (
              <div className="flex gap-1 px-2 py-1">
                {socials.map((s) => (
                  <a key={s.key} href={s.url} target="_blank" rel="noopener" aria-label={s.label} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-grey">
                    <SocialIcon network={s.key} className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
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
