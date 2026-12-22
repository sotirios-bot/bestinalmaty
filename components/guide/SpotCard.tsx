import Link from "next/link";
import { Check, ExternalLink, MapPin, Navigation } from "lucide-react";
import { DirectionsButtons } from "@/components/ui/DirectionsButtons";
import type { SpotData, SpotText } from "@/content/types";
import type { Translator } from "@/lib/i18n/messages";
import { distanceM, formatDistance } from "@/lib/ui/maps";
import { Sources } from "./Sources";

/** One sight or day trip: what it is, a few facts, directions and links. */
export function SpotCard({
  spot,
  text,
  t,
  href,
  downtown,
  links,
  children,
}: {
  spot: SpotData;
  text: SpotText;
  t: Translator;
  href: (p: string) => string;
  /** City centre, for "x km from downtown". */
  downtown: { lat: number; lng: number };
  /** Extra links, e.g. to the day-trip details. */
  links?: { label: string; href: string }[];
  /** Extra content under the facts (booking links). */
  children?: React.ReactNode;
}) {
  const point = spot.lat !== undefined && spot.lng !== undefined ? { lat: spot.lat, lng: spot.lng } : null;
  // Straight-line distance is only shown close to town; day trips give the road distance in their facts.
  const showDistance = point && spot.kind !== "trip";
  const link = "inline-flex items-center gap-1 font-bold underline";
  return (
    <article id={`spot-${spot.id}`} className="scroll-mt-24 rounded-[var(--radius-card)] border-2 border-navy bg-white p-5 sm:p-6">
      <h3 className="text-2xl">{text.name}</h3>
      {showDistance && (
        <p className="mt-1 inline-flex items-center gap-1 text-sm text-navy-300">
          <Navigation className="h-4 w-4" aria-hidden="true" />
          {t("common.fromDowntown", { d: formatDistance(distanceM(downtown, point!), t.locale) })}
        </p>
      )}
      <p className="mt-3 text-lg leading-relaxed">{text.summary}</p>
      {text.facts && text.facts.length > 0 && (
        <dl className="mt-4 grid gap-x-6 gap-y-2 rounded-2xl bg-grey p-4 sm:grid-cols-2">
          {text.facts.map((f) => (
            <div key={f.label}>
              <dt className="text-xs font-bold uppercase tracking-widest text-navy-300">{f.label}</dt>
              <dd className="font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {text.points.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {text.points.map((p) => (
            <li key={p} className="flex gap-2">
              <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      )}
      {children}
      <DirectionsButtons to={point ?? spot.query} name={text.name} t={t} size="sm" className="mt-5" />
      {(spot.website || spot.area || links?.length) && (
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {spot.website && (
            <a href={spot.website} target="_blank" rel="noopener" className={link}>
              {t("guide.officialSite")} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          {spot.area && (
            <Link href={href(`/n/${spot.area}`)} className={link}>
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {t("guide.aboutArea")}
            </Link>
          )}
          {links?.map((l) => (
            <Link key={l.href} href={l.href} className={link}>{l.label}</Link>
          ))}
        </p>
      )}
      <Sources sources={spot.sources} t={t} className="mt-4" />
    </article>
  );
}
