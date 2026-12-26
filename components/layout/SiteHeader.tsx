import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { btn } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";
import { LANGUAGE_NAME, LANGUAGE_SHORT, LANGUAGE_TAG } from "@/lib/i18n/locales";
import { BUSINESS_CTA, GUIDES, PRIMARY_NAV, subscribeUrl } from "@/lib/nav";
import { LanguageMenu } from "./LanguageMenu";

interface MenuItem {
  key: string;
  label: string;
  sub: string;
  href: string;
  emoji: string;
}

function GuideLink({ g, className }: { g: MenuItem; className: string }) {
  return (
    <Link href={g.href} className={className}>
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-lg">{g.emoji}</span>
      <span className="min-w-0">
        <span className="block font-bold">{g.label}</span>
        <span className="block text-sm text-navy-300">{g.sub}</span>
      </span>
    </Link>
  );
}

export async function SiteHeader() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const items = [...PRIMARY_NAV, BUSINESS_CTA].filter((i) => i.live);
  const socials = (["youtube", "tiktok"] as const).flatMap((k) => (city.social[k] ? [{ key: k, url: city.social[k]!, label: t(`social.${k}` as MessageKey) }] : []));
  const guides: MenuItem[] = GUIDES.filter((g) => g.live).map((g) => ({ key: g.path, label: t(g.labelKey), sub: t(g.subKey), href: href(g.path), emoji: g.emoji }));
  const languages = city.locales.map((l) => ({ locale: l, name: LANGUAGE_NAME[l], tag: LANGUAGE_TAG[l] }));
  const langProps = { current: locale, options: languages, defaultLocale: city.defaultLocale, label: t("nav.language"), short: LANGUAGE_SHORT[locale] };
  const subscribe = subscribeUrl(city.social.youtube);
  const link = "rounded-full px-4 py-2 font-semibold hover:bg-navy/5";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        {t("nav.skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={href("/")} className="group flex items-center gap-2" aria-label={`${city.brandName}, ${t("nav.home")}`}>
          <BrandMark className="h-10 w-8 transition-transform duration-300 ease-[var(--ease-bounce)] group-hover:-translate-y-1" />
          <span className="text-xl font-extrabold tracking-tight">{city.brandName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {/* Opens on hover and on keyboard focus, no script needed. */}
          <div className="group relative">
            <button type="button" aria-haspopup="true" className="inline-flex items-center gap-1 rounded-full px-4 py-2 font-semibold hover:bg-navy/5 group-focus-within:bg-navy/5">
              {t("nav.guides")} <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
            </button>
            <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <ul className="grid w-[36rem] grid-cols-2 gap-1 rounded-[var(--radius-card)] border border-line bg-white p-2 shadow-[var(--shadow-lift)]">
                {guides.map((g) => (
                  <li key={g.key}>
                    <GuideLink g={g} className="flex items-start gap-3 rounded-2xl px-3 py-2 hover:bg-coral-50 focus:bg-coral-50" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {items.map((item) => (
            <Link key={item.path} href={href(item.path)} className={link}>
              {t(item.labelKey)}
            </Link>
          ))}
          {languages.length > 1 && <LanguageMenu {...langProps} />}
          {subscribe && (
            <a href={subscribe} target="_blank" rel="noopener" className={`${btn.coral} ml-2 py-2`}>
              <SocialIcon network="youtube" className="h-5 w-5" /> {t("nav.subscribe")}
            </a>
          )}
        </nav>

        {/* No-JS mobile menu */}
        <details className="group relative ml-auto lg:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-navy/5 [&::-webkit-details-marker]:hidden">
            <Menu className="h-6 w-6 group-open:hidden" aria-hidden="true" />
            <X className="hidden h-6 w-6 group-open:block" aria-hidden="true" />
            <span className="sr-only">{t("nav.menu")}</span>
          </summary>
          <nav aria-label="Primary mobile" className="absolute right-0 top-14 max-h-[80dvh] w-80 overflow-auto rounded-[var(--radius-card)] border border-line bg-white p-2 shadow-[var(--shadow-lift)]">
            <p className="px-3 pb-1 pt-2 text-xs font-extrabold uppercase tracking-widest text-coral-700">{t("nav.guides")}</p>
            <ul>
              {guides.map((g) => (
                <li key={g.key}>
                  <GuideLink g={g} className="flex items-start gap-3 rounded-2xl px-3 py-2 hover:bg-cream" />
                </li>
              ))}
            </ul>
            <div className="my-2 border-t border-line" />
            {items.map((item) => (
              <Link key={item.path} href={href(item.path)} className="block rounded-2xl px-4 py-3 font-semibold hover:bg-cream">
                {t(item.labelKey)}
              </Link>
            ))}
            {languages.length > 1 && <LanguageMenu {...langProps} variant="mobile" />}
            {socials.length > 0 && (
              <div className="flex gap-1 px-2 py-1">
                {socials.map((s) => (
                  <a key={s.key} href={s.url} target="_blank" rel="noopener" aria-label={s.label} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-cream">
                    <SocialIcon network={s.key} className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
            {subscribe && (
              <a href={subscribe} target="_blank" rel="noopener" className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-coral px-4 py-3 font-bold">
                <SocialIcon network="youtube" className="h-5 w-5" /> {t("nav.subscribe")}
              </a>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
