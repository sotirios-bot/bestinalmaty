import { ExternalLink } from "lucide-react";
import { GoogleMap } from "@/components/map/GoogleMap";
import { container } from "@/components/ui/styles";
import type { Translator } from "@/lib/i18n/messages";

/** Homepage, above the footer: Google's public transport layer (metro and bus lines). */
export function TransitMap({ t, cityName, lat, lng }: { t: Translator; cityName: string; lat: number; lng: number }) {
  const hasKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  // data=!5m1!1e2 opens Google Maps with the transit layer on.
  const plan = `https://www.google.com/maps/@${lat},${lng},13z/data=!5m1!1e2`;
  return (
    <section className="border-t-2 border-navy py-16" aria-labelledby="transit">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="transit" className="text-3xl sm:text-4xl">{t("useful.transitTitle")}</h2>
            <p className="mt-2 text-lg text-navy-300">{t("useful.transitLead", { city: cityName })}</p>
          </div>
          <a href={plan} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-bold underline">
            {t("useful.transitPlan")} <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-6 h-[28rem] overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-grey">
          <GoogleMap center={{ lat, lng }} zoom={13} transit title={t("useful.transitTitle")} />
        </div>
        {!hasKey && <p className="mt-2 text-sm text-navy-300">{t("useful.transitNoKey")}</p>}
      </div>
    </section>
  );
}
