import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import type { MessageKey } from "@/lib/i18n/messages";
import { BUSINESS_CTA, GUIDES } from "@/lib/nav";
import { whatsappUrl } from "@/lib/whatsapp";
import { typeset } from "@/lib/i18n/typeset";

/** Launch year: the footer never shows an earlier one. */
const COPYRIGHT_FROM = 2027;
const SOCIAL_ORDER = ["youtube", "tiktok", "beehiiv", "instagram"] as const;

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-extrabold uppercase tracking-widest text-yellow">{children}</h2>;
}

export async function SiteFooter({ year }: { year: number }) {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const socials = SOCIAL_ORDER.flatMap((key) => {
    const url = city.social[key];
    return url ? [{ key, url, label: t(`social.${key}` as MessageKey) }] : [];
  });
  // The padding makes each link easier to tap without moving the layout.
  const linkCls = "py-1 text-white/85 hover:text-white hover:underline";
  const owner = city.legalEntity;
  const partner = city.partner;

  return (
    <footer className="on-navy relative mt-0 bg-navy text-white">
      <div aria-hidden="true" className="h-2 bg-gradient-to-r from-yellow via-coral to-yellow" />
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
          {partner && (
            <p className="mt-1 text-white/85">
              {/* The partner's name links to its site once the link is set, wherever the translation puts it. */}
              {t("footer.partnership", { partner: "\u0000" }).split("\u0000").flatMap((part, i) =>
                i === 0
                  ? [part]
                  : [
                      partner.url ? (
                        <a key={i} href={partner.url} target="_blank" rel="noopener" className="py-1 font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white">{partner.name}</a>
                      ) : (
                        <span key={i} className="font-semibold text-white">{partner.name}</span>
                      ),
                      part,
                    ],
              )}
            </p>
          )}
          {whatsappUrl(city.whatsapp) && (
            <a href={whatsappUrl(city.whatsapp)!} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 font-semibold text-white hover:underline">
              <SocialIcon network="whatsapp" className="h-5 w-5 text-whatsapp" /> {t("contact.whatsapp")}
            </a>
          )}
        </div>

        <nav aria-label={t("nav.guides")}>
          <Heading>{t("nav.guides")}</Heading>
          <ul className="mt-4 space-y-2">
            {GUIDES.filter((g) => g.live).map((g) => (
              <li key={g.path}>
                <Link prefetch={false} className={linkCls} href={href(g.path)}>
                  <span aria-hidden="true" className="mr-1.5">{g.emoji}</span>
                  {t(g.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("footer.company")}>
          <Heading>{t("footer.company")}</Heading>
          <ul className="mt-4 space-y-2">
            <li><Link prefetch={false} className={linkCls} href={href("/videos")}>{t("nav.videos")}</Link></li>
            {BUSINESS_CTA.live && <li><Link prefetch={false} className={linkCls} href={href(BUSINESS_CTA.path)}>{t(BUSINESS_CTA.labelKey)}</Link></li>}
            <li><Link prefetch={false} className={linkCls} href={href("/contact")}>{t("nav.contact")}</Link></li>
            <li><Link prefetch={false} className={linkCls} href={href("/sitemap")}>{t("footer.sitemap")}</Link></li>
          </ul>
        </nav>

        <div>
          {socials.length > 0 && (
            <nav aria-label={t("footer.follow")}>
              <Heading>{t("footer.follow")}</Heading>
              <ul className="mt-4 space-y-2">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a className={`inline-flex items-center gap-2 ${linkCls}`} href={s.url} rel="noopener" target="_blank"><SocialIcon network={s.key} className="h-5 w-5" />{s.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <nav aria-label={t("footer.legal")} className="mt-8">
            <Heading>{t("footer.legal")}</Heading>
            <ul className="mt-4 space-y-2">
              <li><Link prefetch={false} className={linkCls} href={href("/terms")}>{t("footer.terms")}</Link></li>
              <li><Link prefetch={false} className={linkCls} href={href("/privacy")}>{t("footer.privacy")}</Link></li>
            </ul>
          </nav>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto max-w-7xl px-4 py-5 text-sm text-white/70 sm:px-6">
          {/* The company line, centred: one part per line on phones, one line on wide screens. */}
          <address className="flex flex-col items-center gap-1 text-center not-italic lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-2">
            <span>
              © {Math.max(year, COPYRIGHT_FROM)}{" "}
              <a href={owner.url} target="_blank" rel="noopener" className="py-1 font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white">{owner.name}</a>
            </span>
            <span aria-hidden="true" className="hidden lg:inline">·</span>
            <span>{typeset(owner.address)}</span>
            <span aria-hidden="true" className="hidden lg:inline">·</span>
            <a href={`mailto:${owner.email}`} className="-my-1 w-fit py-1 underline decoration-white/40 underline-offset-2 hover:text-white hover:decoration-white">{owner.email}</a>
          </address>
        </div>
      </div>
    </footer>
  );
}
