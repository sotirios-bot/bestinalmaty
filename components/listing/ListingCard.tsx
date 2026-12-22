import Link from "next/link";
import { BadgeCheck, MapPin, Navigation, Star } from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icons";
import { CITY } from "@/config/cities";
import type { ListingCard as Card } from "@/lib/data/listings";
import type { MessageKey, Translator } from "@/lib/i18n/messages";
import { distanceM, formatDistance, googleMapsUrl } from "@/lib/ui/maps";

const DOWNTOWN = { lng: CITY.map.center[0], lat: CITY.map.center[1] };

/** Hotel stars as declared by the owner (only shown when set). */
export function Stars({ n, t }: { n: number; t: Translator }) {
  return (
    <span className="inline-flex items-center" aria-label={t("common.stars", { n })} title={t("common.stars", { n })}>
      {Array.from({ length: n }, (_, i) => (
        <Star key={i} className="h-4 w-4 fill-yellow text-navy" aria-hidden="true" />
      ))}
    </span>
  );
}

/** One listing in a list. */
export function ListingCard({ card, t, href }: { card: Card; t: Translator; href: (p: string) => string }) {
  const fromDowntown = formatDistance(distanceM(DOWNTOWN, card), t.locale);
  return (
    <li className={`relative flex gap-4 rounded-[var(--radius-card)] border-2 border-navy bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)] sm:p-5 ${card.verified ? "ring-4 ring-yellow" : ""}`}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-yellow" aria-hidden="true">
        {card.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.logoUrl} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          <CategoryIcon categoryKey={card.categoryKey} className="h-5 w-5" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg leading-tight sm:text-xl">
            <Link href={href(`/p/${card.slug}`)} className="after:absolute after:inset-0 hover:underline">
              {card.name}
            </Link>
          </h3>
          {card.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-navy px-2 py-0.5 text-xs font-bold text-yellow">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t("common.verified")}
            </span>
          )}
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-navy-300">
          <span>{t(`categories.${card.categoryKey}` as MessageKey)}</span>
          {card.starRating ? <Stars n={card.starRating} t={t} /> : null}
          {card.neighbourhoodName && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {card.neighbourhoodName}
            </span>
          )}
          {card.priceLevel && <span aria-label={t("common.priceLevel", { n: card.priceLevel })}>{"₸".repeat(card.priceLevel)}</span>}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1 text-navy-300">
            <Navigation className="h-4 w-4" aria-hidden="true" />
            {t("common.fromDowntown", { d: fromDowntown })}
          </span>
          <a href={googleMapsUrl(card.lat, card.lng)} target="_blank" rel="noopener" className="relative z-10 font-bold underline">
            {t("common.showOnMap")}
          </a>
        </p>
      </div>
    </li>
  );
}

export function ListingList({ children }: { children: React.ReactNode }) {
  return <ul className="grid gap-4">{children}</ul>;
}
