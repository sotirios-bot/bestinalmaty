import type { Metadata } from "next";
import { getCity, getT } from "@/lib/city/server";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("nav.about"), alternates: await pageAlternates("/about") };
}

export default async function AboutPage() {
  const [city, t] = await Promise.all([getCity(), getT()]);
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-5xl sm:text-6xl">{t("about.title")}</h1>
      <p className="mt-6 text-xl font-medium sm:text-2xl">{t("about.lead")}</p>
      <div className="prose-bia mt-8 text-lg">
        <p>{t("about.body1")}</p>
        <p>{t("about.body2")}</p>
        <p>{t("about.operator", { entity: city.legalEntity.name, address: city.legalEntity.address })}</p>
      </div>
    </article>
  );
}
