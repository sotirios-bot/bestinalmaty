import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";
import { GUIDES } from "@/lib/nav";

/** Launch year: the footer never shows an earlier one. */
const COPYRIGHT_FROM = 2027;
const SOCIAL_ORDER = ["youtube", "tiktok", "beehiiv", "instagram"] as const;

export async function SiteFooter({ year }: { year: number }) {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const socials = SOCIAL_ORDER.flatMap((key) => {
    const url = city.social[key];
    return url ? [{ key, url, label: t(`social.${key}` as MessageKey) }] : [];
  });

  return (
    <footer className="on-navy mt-24 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark className="h-12 w-10" ink="var(--color-navy)" />
            <p className="text-2xl font-extrabold tracking-tight">{city.brandName}</p>
          </div>
          <p className="mt-5 text-lg font-bold">
            {t("footer.madeWith", { heart: "\u2764\uFE0F" }).split("\u2764\uFE0F").flatMap((part, i, arr) =>
              i < arr.length - 1
                ? [
                    part,
                    <span key={i} role="img" aria-label={t("footer.heartLabel")}>
                      {"\u2764\uFE0F"}
                    </span>,
                  ]
                : [part],
            )}
          </p>
          <address className="mt-4 not-italic text-white/80">
            {city.legalEntity.name}
            <br />
            {city.legalEntity.address}
          </address>
        </div>

        <nav aria-label={t("nav.plan")}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-yellow">{t("nav.plan")}</h2>
          <ul className="mt-4 space-y-2">
            {GUIDES.filter((g) => g.live).map((g) => (
              <li key={g.path}><Link prefetch={false} className="hover:underline" href={href(g.path)}>{t(g.labelKey)}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("footer.legal")}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-yellow">{t("footer.legal")}</h2>
          <ul className="mt-4 space-y-2">
            <li><Link prefetch={false} className="hover:underline" href={href("/terms")}>{t("footer.terms")}</Link></li>
            <li><Link prefetch={false} className="hover:underline" href={href("/privacy")}>{t("footer.privacy")}</Link></li>
            <li><Link prefetch={false} className="hover:underline" href={href("/about")}>{t("nav.about")}</Link></li>
            <li><Link prefetch={false} className="hover:underline" href={href("/contact")}>{t("nav.contact")}</Link></li>
            <li><Link prefetch={false} className="hover:underline" href={href("/sitemap")}>{t("footer.sitemap")}</Link></li>
          </ul>
        </nav>

        {socials.length > 0 && (
          <nav aria-label={t("footer.follow")}>
            <h2 className="text-sm font-bold uppercase tracking-widest text-yellow">{t("footer.follow")}</h2>
            <ul className="mt-4 space-y-2">
              {socials.map((s) => (
                <li key={s.key}>
                  <a className="inline-flex items-center gap-2 hover:underline" href={s.url} rel="noopener" target="_blank"><SocialIcon network={s.key} className="h-5 w-5" />{s.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto max-w-7xl px-4 py-5 text-sm text-white/70 sm:px-6">
          <p>{t("footer.rights", { year: Math.max(year, COPYRIGHT_FROM), entity: city.legalEntity.name })}</p>
        </div>
      </div>
    </footer>
  );
}
