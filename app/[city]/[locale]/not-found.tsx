import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { getHref } from "@/lib/city/links";
import { getT } from "@/lib/city/server";

export default async function NotFound() {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center">
      <BrandMark className="h-28 w-24 animate-pin-drop" />
      <h1 className="mt-8 text-4xl sm:text-5xl">{t("notFound.title")}</h1>
      <p className="mt-4 text-lg text-navy-300">{t("notFound.body")}</p>
      <Link href={href("/")} className="mt-8 rounded-full border-2 border-navy bg-yellow px-7 py-3 font-bold shadow-[var(--shadow-pop)] hover:-translate-y-0.5">
        {t("notFound.home")}
      </Link>
    </section>
  );
}
