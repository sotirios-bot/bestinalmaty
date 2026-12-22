import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { MessageForm } from "@/components/forms/MessageForm";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { messageFormLabels } from "@/lib/ui/form-labels";
import { bundle } from "@/lib/ui/labels";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("contact.title"), description: t("contact.lead"), alternates: await pageAlternates("/contact") };
}

export default async function ContactPage() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-5xl sm:text-6xl">{t("contact.title")}</h1>
      <p className="mt-6 text-xl font-medium">{t("contact.lead")}</p>
      <dl className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="rounded-[var(--radius-card)] border-2 border-navy p-6">
          <dt className="flex items-center gap-2 font-bold"><Mail className="h-5 w-5" aria-hidden="true" /> Email</dt>
          <dd className="mt-2 text-lg">
            {city.contactEmail ? (
              <a className="font-semibold underline underline-offset-4" href={`mailto:${city.contactEmail}`}>
                {t("contact.email", { email: city.contactEmail })}
              </a>
            ) : (
              t("contact.emailComingSoon")
            )}
          </dd>
        </div>
        <div className="rounded-[var(--radius-card)] border-2 border-navy p-6">
          <dt className="flex items-center gap-2 font-bold"><MapPin className="h-5 w-5" aria-hidden="true" /> {t("contact.postal")}</dt>
          <dd className="mt-2 text-lg">
            {city.legalEntity.name}
            <br />
            {city.legalEntity.address}
          </dd>
        </div>
      </dl>
      <section className="mt-10 rounded-[var(--radius-card)] border-2 border-navy p-6 sm:p-8" aria-labelledby="contact-form">
        <h2 id="contact-form" className="text-2xl">{t("forms.contactTitle")}</h2>
        <div className="mt-5">
          <MessageForm kind="collaborate" labels={messageFormLabels(t)} topics={bundle(t, "forms.kinds")} privacyHref={href("/privacy")} />
        </div>
      </section>
    </article>
  );
}
