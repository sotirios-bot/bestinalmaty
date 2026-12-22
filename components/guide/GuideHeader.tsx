import { ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { container } from "@/components/ui/styles";
import type { Translator } from "@/lib/i18n/messages";

/** Yellow page header for a guide: breadcrumbs, H1, lead and when the facts were checked. */
export function GuideHeader({ t, title, lead, homeHref, checked, locale }: { t: Translator; title: string; lead: string; homeHref: string; checked: string; locale: string }) {
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${checked}-01T12:00:00Z`));
  return (
    <header className="border-b-2 border-navy bg-yellow">
      <div className={`${container} pb-12 pt-8`}>
        <Breadcrumbs items={[{ name: t("nav.home"), href: homeHref }, { name: title }]} />
        <h1 className="mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-5 max-w-3xl text-lg font-medium sm:text-xl">{lead}</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-navy bg-white px-4 py-1 text-sm font-semibold">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t("guide.checked", { date: month })}
        </p>
      </div>
    </header>
  );
}
