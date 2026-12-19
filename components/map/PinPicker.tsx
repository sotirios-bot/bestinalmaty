"use client";

/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { coordsFromMapsLink } from "@/lib/ui/maps";
import { loadGoogleMaps } from "./GoogleMap";

export interface PinPickerProps {
  center: { lat: number; lng: number };
  value: { lng: number; lat: number } | null;
  onChange: (p: { lng: number; lat: number }) => void;
  labels: { hint: string; paste: string; pastePlaceholder: string; pasteError: string; set: string };
}

const round = (n: number) => Number(n.toFixed(6));

/** Click the Google map (or drag the pin) to place the listing, or paste a Google Maps link. */
export function PinPicker({ center, value, onChange, labels }: PinPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const marker = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const cb = useRef(onChange);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState(false);
  useEffect(() => {
    cb.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !ref.current) return;
        const m = new google.maps.Map(ref.current, {
          center: value ?? center,
          zoom: value ? 17 : 13,
          mapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID",
          streetViewControl: false,
          mapTypeControl: false,
          clickableIcons: false,
        });
        map.current = m;
        const mk = new google.maps.marker.AdvancedMarkerElement({ gmpDraggable: true, position: value ?? undefined, map: value ? m : null });
        marker.current = mk;
        mk.addListener("dragend", () => {
          const p = mk.position as google.maps.LatLngLiteral | null;
          if (p) cb.current({ lat: round(Number(p.lat)), lng: round(Number(p.lng)) });
        });
        m.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (!e.latLng) return;
          mk.position = e.latLng;
          mk.map = m;
          cb.current({ lat: round(e.latLng.lat()), lng: round(e.latLng.lng()) });
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A pasted link moves the pin.
  useEffect(() => {
    if (!value || !map.current || !marker.current) return;
    marker.current.position = value;
    marker.current.map = map.current;
    map.current.panTo(value);
  }, [value]);

  return (
    <div>
      <p className="text-sm text-navy-300">{labels.hint}</p>
      <div ref={ref} className="mt-2 h-80 w-full overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-grey" />
      <label className="mt-3 block text-sm font-bold" htmlFor="pin-link">{labels.paste}</label>
      <div className="mt-1 flex gap-2">
        <input
          id="pin-link"
          value={link}
          onChange={(e) => {
            setLink(e.target.value);
            setLinkError(false);
          }}
          placeholder={labels.pastePlaceholder}
          className="min-w-0 flex-1 rounded-xl border-2 border-navy px-3 py-2"
        />
        <button
          type="button"
          className="rounded-full border-2 border-navy px-4 py-2 font-bold hover:bg-yellow"
          onClick={() => {
            const c = coordsFromMapsLink(link);
            if (!c) return setLinkError(true);
            onChange({ lat: round(c.lat), lng: round(c.lng) });
          }}
        >
          {labels.set}
        </button>
      </div>
      {linkError && <p className="mt-1 text-sm font-semibold text-red-700" role="alert">{labels.pasteError}</p>}
    </div>
  );
}
