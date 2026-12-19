import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageForm } from "@/components/forms/MessageForm";
import { card } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { listingBySlug } from "@/lib/data/listings";
import { messageFormLabels } from "@/lib/ui/form-labels";
import { PLACEHOLDER } from "@/lib/ui/static-params";

export async function generateStaticParams() {
  return [{ slug: PLACEHOLDER }];
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("claim.metaTitle"), robots: { index: false } };
}

/** Claims are checked by hand: the owner writes to us, we verify and assign the listing in admin. */
export default async function ClaimPage({ params }: PageProps<"/[locale]/claim/[slug]">) {
  const [{ slug }, city, locale, t, href] = await Promise.all([params, getCity(), getLocale(), getT(), getHref()]);
  const l = await listingBySlug(city.slug, locale, slug);
  if (!l) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl">{t("claim.title", { name: l.name })}</h1>
      <p className="mt-2 text-navy-300">{l.address}</p>
      <p className="mt-4 text-lg">{t("claim.lead")}</p>
      <div className={`${card} mt-8 p-6 sm:p-8`}>
        {l.claimed ? (
          <p className="font-semibold">{t("claim.alreadyClaimed")}</p>
        ) : (
          <MessageForm
            kind="claim"
            listingSlug={l.slug}
            defaultMessage={t("claim.defaultMessage", { name: l.name })}
            labels={{ ...messageFormLabels(t), company: t("claim.role"), send: t("claim.send"), sent: t("claim.sent") }}
            privacyHref={href("/privacy")}
          />
        )}
      </div>
    </div>
  );
}
