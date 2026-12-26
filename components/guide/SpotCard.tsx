import { ExternalLink, MapPin } from "lucide-react";
import { DirectionsButtons } from "@/components/ui/DirectionsButtons";
import { Emphasis } from "@/components/ui/Emphasis";
import { Photo } from "@/components/ui/Photo";
import { PinBadge, type PinColor } from "@/components/map/pins";
import type { Photo as PhotoData, SpotData, SpotText } from "@/content/types";
import type { Translator } from "@/lib/i18n/messages";
import { distanceM, formatDistance } from "@/lib/ui/maps";

const KIND_EMOJI: Record<SpotData["kind"], string> = { city: "🏙️", mountains: "🏔️", trip: "🚙" };

/** One sight or day trip: a photo, what it is, a few facts, directions. The number matches its pin on the map. */
export function SpotCard({ spot, text, n, color, photo, t, downtown, children }: {
  spot: SpotData;
  text: SpotText;
  /** Its number on the map, if it has a pin. */
  n?: number;
  color: PinColor;
  photo?: PhotoData;
  t: Translator;
  /** City centre, for "x km from the centre". */
  downtown: { lat: number; lng: number };
  /** Extra content under the facts (booking links). */
  children?: React.ReactNode;
}) {
  const point = spot.lat !== undefined && spot.lng !== undefined ? { lat: spot.lat, lng: spot.lng } : null;
  // Straight-line distance only close to town; day trips give the road distance in their facts.
  const showDistance = point && spot.kind !== "trip";
  return (
    <article id={`spot-${spot.id}`} className="flex scroll-mt-24 flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
      <div className="relative">
        <Photo photo={photo} alt={text.name} emoji={KIND_EMOJI[spot.kind]} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[16/9] w-full" />
        {n !== undefined && <PinBadge n={n} color={color} className="absolute left-4 top-4" />}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-2xl">{text.name}</h3>
        {showDistance && (
          <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-navy-300">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {t("guide.fromCentre", { d: formatDistance(distanceM(downtown, point!), t.locale) })}
          </p>
        )}
        <p className="mt-3 text-lg leading-relaxed">
          <Emphasis text={text.summary} />
        </p>
        {text.facts && text.facts.length > 0 && (
          <dl className="mt-4 grid gap-x-6 gap-y-3 rounded-2xl bg-cream p-4 sm:grid-cols-2">
            {text.facts.map((f) => (
              <div key={f.label}>
                <dt className="text-xs font-extrabold uppercase tracking-widest text-coral-700">{f.label}</dt>
                <dd className="font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {text.points.length > 0 && (
          <ul className="mt-4 space-y-2">
            {text.points.map((p) => (
              <li key={p} className="flex gap-2 leading-snug">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                <span><Emphasis text={p} /></span>
              </li>
            ))}
          </ul>
        )}
        {children}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
          <DirectionsButtons to={point ?? spot.query} name={text.name} t={t} size="sm" />
          {spot.website && (
            <a href={spot.website} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-bold underline">
              {t("guide.officialSite")} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
