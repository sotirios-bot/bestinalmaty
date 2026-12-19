"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics/events";

type Kind = "phone" | "website" | "whatsapp" | "social";

/** Counts contact clicks (first-party, cookieless) for the owner dashboard, plus a GA4 event after consent. */
export function ContactLink({ listingId, kind, href, children, className }: { listingId: string; kind: Kind; href: string; children: React.ReactNode; className?: string }) {
  const external = kind !== "phone";
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener nofollow" } : {})}
      onClick={() => {
        track({ event: "click_contact", listing_id: listingId, contact_type: kind });
        navigator.sendBeacon?.("/api/stats", JSON.stringify({ listingId, kind }));
      }}
    >
      {children}
    </a>
  );
}

/** Records one page view per page load (no cookies, no personal data). */
export function ViewBeacon({ listingId, category }: { listingId: string; category: string }) {
  useEffect(() => {
    track({ event: "view_listing", listing_id: listingId, category });
    navigator.sendBeacon?.("/api/stats", JSON.stringify({ listingId, kind: "view" }));
  }, [listingId, category]);
  return null;
}
