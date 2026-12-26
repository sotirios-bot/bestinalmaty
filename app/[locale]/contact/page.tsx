import type { Metadata } from "next";
import Link from "next/link";
import { UsersRound } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { PageHero } from "@/components/ui/PageHero";
import { btn, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { pageAlternates } from "@/lib/seo/alternates";
import { whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  // The lead's two lines in one description. Chinese needs no space between sentences.
  const description = [t("contact.lead"), t("contact.leadAction")].join(locale === "zh" ? "" : " ");
  return { title: t("contact.title"), description, alternates: await pageAlternates("/contact") };
}

/** WhatsApp for questions and video briefs, then a call to join the team. */
export default async function ContactPage() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const chat = whatsappUrl(city.whatsapp);
  // Opens WhatsApp with the first line of the message written.
  const apply = whatsappUrl(city.whatsapp, t("contact.joinMessage"));
  return (
    <>
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("contact.title") }]} emoji="💬" title={t("contact.title")} lead={<>{t("contact.lead")}<br />{t("contact.leadAction")}</>}>
        {chat ? (
          <a href={chat} target="_blank" rel="noopener" className={`${btn.primary} px-6 py-3 text-lg`}>
            <SocialIcon network="whatsapp" className="h-6 w-6" /> {t("contact.whatsapp")}
          </a>
        ) : (
          <p className="inline-flex rounded-2xl bg-white/80 px-5 py-3 font-semibold">{t("contact.whatsappSoon")}</p>
        )}
      </PageHero>
      <div className={`${container} grid gap-6 py-14 md:grid-cols-2`}>
        <section className="rounded-[var(--radius-card)] bg-coral p-6 sm:p-8" aria-labelledby="contact-business">
          <p className="text-4xl" aria-hidden="true">🎬</p>
          <h2 id="contact-business" className="mt-3 text-2xl">{t("contact.businessTitle")}</h2>
          <p className="mt-2 text-lg">{t("contact.businessBody")}</p>
          <Link href={href("/for-business")} className={`${btn.primary} mt-5`}>{t("contact.businessCta")}</Link>
        </section>
        <section className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8" aria-labelledby="contact-join">
          <h2 id="contact-join" className="flex items-center gap-2 text-2xl">
            <UsersRound className="h-6 w-6 text-coral-700" aria-hidden="true" /> {t("contact.joinTitle")}
          </h2>
          <p className="mt-2 text-lg">{t("contact.joinBody")}</p>
          {apply && (
            <a href={apply} target="_blank" rel="noopener" className={`${btn.ghost} mt-5`}>
              <SocialIcon network="whatsapp" className="h-5 w-5" /> {t("contact.joinCta")}
            </a>
          )}
        </section>
      </div>
    </>
  );
}
