import { TriangleAlert } from "lucide-react";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LEGAL_LAST_UPDATED, renderLegal, type LegalDoc } from "@/lib/legal/render";

export async function LegalPage({ doc }: { doc: LegalDoc }) {
  const [city, locale, t] = await Promise.all([getCity(), getLocale(), getT()]);
  const { title, html } = await renderLegal(doc, city.slug, locale);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      {city.legalDraft && (
        <p role="note" className="mb-8 flex items-start gap-3 rounded-2xl border-2 border-navy bg-yellow p-4 font-semibold">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          {t("legal.draftBanner")}
        </p>
      )}
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 text-navy-300">{t("legal.lastUpdated", { date: LEGAL_LAST_UPDATED })}</p>
      <div
        className="prose-bia mt-8 [&_table]:my-6 [&_table]:w-full [&_table]:border-collapse [&_table]:text-left [&_td]:border [&_td]:border-line [&_td]:p-2 [&_td]:align-top [&_th]:border [&_th]:border-line [&_th]:bg-grey [&_th]:p-2"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}

export async function legalMetadata(doc: LegalDoc) {
  const [city, locale] = await Promise.all([getCity(), getLocale()]);
  const { title } = await renderLegal(doc, city.slug, locale);
  // Keep unapproved drafts out of search results.
  return { title, robots: city.legalDraft ? { index: false, follow: true } : undefined, alternates: { canonical: `/${doc}` } };
}
