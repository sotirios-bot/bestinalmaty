import type { Metadata } from "next";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { PageHero } from "@/components/ui/PageHero";
import { btn, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { pageAlternates } from "@/lib/seo/alternates";
import { formatPhone, whatsappUrl } from "@/lib/whatsapp";
import { typeset } from "@/lib/i18n/typeset";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("contact.title"), description: t("contact.lead"), alternates: await pageAlternates("/contact") };
}

/** WhatsApp for questions and video briefs, then the company behind the site. */
export default async function ContactPage() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const chat = whatsappUrl(city.whatsapp);
  const owner = city.legalEntity;
  return (
    <>
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("contact.title") }]} emoji="💬" title={t("contact.title")} lead={t("contact.lead")}>
        {chat ? (
          <a href={chat} target="_blank" rel="noopener" className={`${btn.primary} px-6 py-3 text-lg`}>
            <SocialIcon network="whatsapp" className="h-6 w-6" /> {t("contact.whatsapp")} · {formatPhone(city.whatsapp!)}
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
        <section className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8" aria-labelledby="contact-company">
          <h2 id="contact-company" className="flex items-center gap-2 text-2xl">
            <Building2 className="h-6 w-6 text-coral-700" aria-hidden="true" /> {t("contact.company")}
          </h2>
          <address className="mt-3 text-lg not-italic">
            <a href={owner.url} target="_blank" rel="noopener" className="font-bold underline decoration-coral decoration-2 underline-offset-4 hover:text-coral-700">{owner.name}</a>
            <br />
            {typeset(owner.address)}
            <br />
            <a href={`mailto:${owner.email}`} className="font-semibold text-coral-700 hover:underline">{owner.email}</a>
          </address>
        </section>
      </div>
    </>
  );
}
