import Link from "next/link";
import type { ReactNode } from "react";
import { BedDouble, Bus, ChevronDown, Compass, Landmark, MapPin, Menu, Mountain, X } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { CategoryIcon } from "@/components/ui/category-icons";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { categoriesFor } from "@/lib/data/city";
import { allNeighbourhoods } from "@/lib/data/neighbourhoods";
import { neighbourhoodList } from "@/content";
import type { MessageKey } from "@/lib/i18n/messages";
import { LANGUAGE_NAME, LANGUAGE_SHORT, LANGUAGE_TAG } from "@/lib/i18n/locales";
import { BUSINESS_CTA, GUIDES, PRIMARY_NAV } from "@/lib/nav";
import { LanguageMenu } from "./LanguageMenu";

interface MenuItem {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** Short line under the label (popular neighbourhoods). */
  sub?: string;
}

interface MenuGroup {
  title?: string;
  items: MenuItem[];
}

function ItemLink({ c, className }: { c: MenuItem; className: string }) {
  return (
    <Link href={c.href} className={className}>
      <span className="mt-0.5">{c.icon}</span>
      <span className="min-w-0">
        <span className="block">{c.label}</span>
        {c.sub && <span className="block text-sm font-normal text-navy-300">{c.sub}</span>}
      </span>
    </Link>
  );
}

/** Desktop dropdown: opens on hover and on keyboard focus, no script needed. */
function Dropdown({ label, groups, all }: { label: string; groups: MenuGroup[]; all?: { label: string; href: string } }) {
  return (
    <div className="group relative">
      <button type="button" aria-haspopup="true" className="inline-flex items-center gap-1 rounded-full px-4 py-2 font-semibold hover:bg-navy/10 group-focus-within:bg-navy/10">
        {label} <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="w-[32rem] rounded-[var(--radius-card)] border-2 border-navy bg-white p-2 shadow-[var(--shadow-pop)]">
          <div className="max-h-[70dvh] overflow-auto">
            {groups.map((g, gi) => (
              <div key={gi} className={gi > 0 ? "mt-1 border-t-2 border-line pt-1" : ""}>
                {g.title && <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-widest text-navy-300">{g.title}</p>}
                <ul className="grid grid-cols-2 gap-1">
                  {g.items.map((c) => (
                    <li key={c.key}>
                      <ItemLink c={c} className="flex items-start gap-2 rounded-xl px-3 py-2 font-semibold hover:bg-yellow focus:bg-yellow" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {all && (
            <Link href={all.href} className="mt-1 block rounded-xl border-t-2 border-line px-3 py-2 font-bold underline hover:bg-grey">
              {all.label}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/** Mobile menu group: a nested disclosure. */
function MobileGroup({ label, groups, all }: { label: string; groups: MenuGroup[]; all?: { label: string; href: string } }) {
  return (
    <details className="group/sub">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 font-semibold hover:bg-grey [&::-webkit-details-marker]:hidden">
        {label} <ChevronDown className="h-4 w-4 group-open/sub:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="mb-1 ml-3 border-l-2 border-line pl-2">
        {groups.map((g, gi) => (
          <li key={gi}>
            {g.title && <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-widest text-navy-300">{g.title}</p>}
            <ul>
              {g.items.map((c) => (
                <li key={c.key}>
                  <ItemLink c={c} className="flex items-start gap-2 rounded-xl px-3 py-2 hover:bg-grey" />
                </li>
              ))}
            </ul>
          </li>
        ))}
        {all && (
          <li>
            <Link href={all.href} className="block rounded-xl px-3 py-2 font-bold underline hover:bg-grey">{all.label}</Link>
          </li>
        )}
      </ul>
    </details>
  );
}

const GUIDE_ICONS: Record<string, typeof Compass> = {
  "/first-time": Compass,
  "/things-to-do": Landmark,
  "/day-trips": Mountain,
  "/where-to-stay": BedDouble,
  "/getting-around": Bus,
};

export async function SiteHeader() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const items = PRIMARY_NAV.filter((i) => i.live);
  const socials = (["youtube", "tiktok"] as const).flatMap((k) => (city.social[k] ? [{ key: k, url: city.social[k]!, label: t(`social.${k}` as MessageKey) }] : []));
  const [catRows, nbRows] = await Promise.all([categoriesFor(city), allNeighbourhoods(city.slug, locale)]);
  const cats: MenuItem[] = catRows.map((c) => ({
    key: c.key,
    label: t(`categories.${c.key}` as MessageKey),
    href: href(`/c/${c.key}`),
    icon: <CategoryIcon categoryKey={c.key} className="h-4 w-4 shrink-0" aria-hidden="true" />,
  }));
  // Popular areas first (in the curated order, with their tagline), then the rest A to Z.
  const curated = neighbourhoodList(city.slug, locale);
  const nbItem = (n: { slug: string; name: string }, sub?: string): MenuItem => ({ key: n.slug, label: n.name, sub, href: href(`/n/${n.slug}`), icon: <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> });
  const popular = curated.filter((c) => c.popular).flatMap((c) => {
    const row = nbRows.find((n) => n.slug === c.slug);
    return row ? [nbItem(row, c.tagline)] : [];
  });
  const rest = nbRows.filter((n) => !popular.some((p) => p.key === n.slug)).sort((a, b) => a.name.localeCompare(b.name, locale)).map((n) => nbItem(n));
  const nbGroups: MenuGroup[] = popular.length ? [{ title: t("nav.popularAreas"), items: popular }, { title: t("nav.moreAreas"), items: rest }] : [{ items: rest }];
  const nbs = nbRows;
  const guides: MenuItem[] = GUIDES.filter((g) => g.live).map((g) => {
    const Icon = GUIDE_ICONS[g.path] ?? Compass;
    return { key: g.path, label: t(g.labelKey), sub: t(g.subKey), href: href(g.path), icon: <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> };
  });
  const languages = city.locales.map((l) => ({ locale: l, name: LANGUAGE_NAME[l], tag: LANGUAGE_TAG[l] }));
  const langProps = { current: locale, options: languages, defaultLocale: city.defaultLocale, label: t("nav.language"), short: LANGUAGE_SHORT[locale] };
  const allNbs = { label: t("nav.allNeighbourhoods"), href: href("/n") };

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

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          <Dropdown label={t("nav.plan")} groups={[{ items: guides }]} />
          {cats.length > 0 && <Dropdown label={t("nav.categories")} groups={[{ items: cats }]} />}
          {nbs.length > 0 ? (
            <Dropdown label={t("nav.neighbourhoods")} groups={nbGroups} all={allNbs} />
          ) : (
            <Link href={href("/n")} className="rounded-full px-4 py-2 font-semibold hover:bg-navy/10">{t("nav.neighbourhoods")}</Link>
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
          {languages.length > 1 && <LanguageMenu {...langProps} />}
          {BUSINESS_CTA.live && (
            <Link href={href(BUSINESS_CTA.path)} className="ml-2 rounded-full bg-navy px-5 py-2 font-bold text-white hover:bg-navy-700">
              {t(BUSINESS_CTA.labelKey)}
            </Link>
          )}
        </nav>

        {/* No-JS mobile menu (the full menu needs a wide screen: Russian labels are long) */}
        <details className="group relative ml-auto xl:hidden">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-navy/10 [&::-webkit-details-marker]:hidden">
            <Menu className="h-6 w-6 group-open:hidden" aria-hidden="true" />
            <X className="hidden h-6 w-6 group-open:block" aria-hidden="true" />
            <span className="sr-only">{t("nav.menu")}</span>
          </summary>
          <nav aria-label="Primary mobile" className="absolute right-0 top-14 max-h-[80dvh] w-72 overflow-auto rounded-[var(--radius-card)] border-2 border-navy bg-white p-2 shadow-[var(--shadow-pop)]">
            <MobileGroup label={t("nav.plan")} groups={[{ items: guides }]} />
            {cats.length > 0 && <MobileGroup label={t("nav.categories")} groups={[{ items: cats }]} />}
            {nbs.length > 0 ? (
              <MobileGroup label={t("nav.neighbourhoods")} groups={nbGroups} all={allNbs} />
            ) : (
              <Link href={href("/n")} className="block rounded-xl px-4 py-3 font-semibold hover:bg-grey">{t("nav.neighbourhoods")}</Link>
            )}
            {items.map((item) => (
              <Link key={item.path} href={href(item.path)} className="block rounded-xl px-4 py-3 font-semibold hover:bg-grey">
                {t(item.labelKey)}
              </Link>
            ))}
            {languages.length > 1 && <LanguageMenu {...langProps} variant="mobile" />}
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
