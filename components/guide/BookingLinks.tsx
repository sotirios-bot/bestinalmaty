import { ExternalLink, Ticket } from "lucide-react";
import type { Locale } from "@/config/cities/schema";
import { BOOKING_PLATFORMS } from "@/content/almaty/guides";
import type { Translator } from "@/lib/i18n/messages";

/** "Book a tour": each platform's search for this trip, or its Almaty page. Plain links, no affiliate tracking. */
export function BookingLinks({ query, t, locale }: { query: string; t: Translator; locale: Locale }) {
  const platforms = BOOKING_PLATFORMS.filter((p) => !p.languages || p.languages.includes(locale));
  return (
    <div className="mt-5 rounded-2xl border-2 border-dashed border-navy p-4">
      <p className="flex items-center gap-2 font-extrabold">
        <Ticket className="h-5 w-5" aria-hidden="true" /> {t("guide.bookTitle")}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {platforms.map((p) => (
          <li key={p.key}>
            <a href={p.url(query)} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 rounded-full border-2 border-navy bg-white px-3 py-1 text-sm font-bold hover:bg-yellow">
              {p.name} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
