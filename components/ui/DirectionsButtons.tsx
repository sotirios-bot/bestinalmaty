import { Navigation } from "lucide-react";
import type { Translator } from "@/lib/i18n/messages";
import { googleDirectionsUrl, twoGisDirectionsUrl } from "@/lib/ui/maps";

/**
 * "Directions" in Google Maps and in 2GIS (the map app most people in
 * Kazakhstan use). A point when we have one, else a place name to look up.
 */
export function DirectionsButtons({
  to,
  name,
  t,
  size = "md",
  className = "",
}: {
  to: { lat: number; lng: number } | string;
  name: string;
  t: Translator;
  size?: "sm" | "md";
  className?: string;
}) {
  const pill =
    size === "sm"
      ? "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-bold shadow-sm ring-1 ring-navy/15 transition hover:bg-yellow hover:ring-yellow-600"
      : "inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold shadow-sm ring-1 ring-navy/15 transition hover:bg-yellow hover:ring-yellow-600";
  const apps = [
    { key: "google", label: t("directions.google"), url: googleDirectionsUrl(to) },
    { key: "2gis", label: t("directions.twoGis"), url: twoGisDirectionsUrl(to) },
  ];
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-widest text-navy-300">
        <Navigation className="h-4 w-4" aria-hidden="true" /> {t("directions.label")}
      </span>
      {apps.map((a) => (
        <a key={a.key} href={a.url} target="_blank" rel="noopener nofollow" aria-label={t("directions.aria", { name, app: a.label })} className={pill}>
          {a.label}
        </a>
      ))}
    </div>
  );
}
