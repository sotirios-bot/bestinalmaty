import Link from "next/link";
import { MapPin } from "lucide-react";
import type { NeighbourhoodCard as Card } from "@/lib/data/neighbourhoods";
import type { Translator } from "@/lib/i18n/messages";

export function NeighbourhoodCard({ n, t, href }: { n: Card; t: Translator; href: (p: string) => string }) {
  return (
    <li className="relative flex gap-4 rounded-[var(--radius-card)] border-2 border-navy bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-pop)]">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-yellow" aria-hidden="true">
        <MapPin className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg">
          <Link href={href(`/n/${n.slug}`)} className="after:absolute after:inset-0 hover:underline">{n.name}</Link>
        </h3>
        <p className="mt-0.5 text-sm text-navy-300">
          {n.districtName ? `${n.districtName} · ` : ""}
          {n.listingCount === 1 ? t("common.listing") : t("common.listings", { n: n.listingCount })}
        </p>
      </div>
    </li>
  );
}
