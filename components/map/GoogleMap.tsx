"use client";

/// <reference types="google.maps" />
import { useEffect, useRef, useState, type RefObject } from "react";

export interface MapPin {
  name: string;
  /** Page the pin's popup links to. */
  href: string;
  lat: number;
  lng: number;
  /** Verified places get the yellow pin. */
  verified?: boolean;
  /** Used to filter pins (neighbourhood page category buttons). */
  categoryKey?: string;
}

export interface GoogleMapProps {
  center: { lat: number; lng: number };
  zoom: number;
  pins?: MapPin[];
  /** Only pins of this category are shown (null = all). */
  category?: string | null;
  /** Pin at the centre (listing pages). */
  markCenter?: boolean;
  /** Accessible name of the map. */
  title: string;
  /** Label of the popup link. */
  openLabel?: string;
  /** Show public transport lines (metro, buses). Needs the API key. */
  transit?: boolean;
  className?: string;
}

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
export const HAS_MAPS_KEY = Boolean(KEY);
export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

let loading: Promise<void> | null = null;

/** Loads the Maps JavaScript API once per page. Without a key it loads in Google's development mode. */
export function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("browser only"));
  if (window.google?.maps?.Map) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const cb = "__biaMapsReady";
    (window as unknown as Record<string, () => void>)[cb] = () => resolve();
    const s = document.createElement("script");
    const params = new URLSearchParams({ loading: "async", libraries: "marker", v: "weekly", callback: cb });
    if (KEY) params.set("key", KEY);
    s.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    s.async = true;
    s.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * True once the element is near the screen (300px ahead). Maps load only then,
 * so a map further down the page costs nothing until the visitor scrolls to it.
 */
export function useNearViewport(ref: RefObject<HTMLElement | null>, enabled = true): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || near) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, enabled, near]);
  return near;
}

/** No key (local preview): Google's standard embed, centred on the same point, without our pins. */
function Embed({ center, zoom, markCenter, title, className }: GoogleMapProps) {
  const at = `${center.lat},${center.lng}`;
  const src = markCenter ? `https://maps.google.com/maps?q=${at}&z=${zoom}&output=embed` : `https://maps.google.com/maps?ll=${at}&z=${zoom}&output=embed`;
  return <iframe title={title} src={src} className={`h-full w-full border-0 ${className ?? ""}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />;
}

function pinElement(verified: boolean) {
  const { PinElement } = google.maps.marker;
  return new PinElement({ background: verified ? "#FEC50C" : "#0B1F33", borderColor: "#0B1F33", glyphColor: verified ? "#0B1F33" : "#FEC50C" }).element;
}

/** A Google map. With NEXT_PUBLIC_GOOGLE_MAPS_API_KEY it shows our pins; without it, a plain embed. */
export function GoogleMap(props: GoogleMapProps) {
  const { center, zoom, pins = [], category = null, markCenter, title, openLabel = "Open", className, transit } = props;
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const markers = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const info = useRef<google.maps.InfoWindow | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const near = useNearViewport(ref, Boolean(KEY));

  useEffect(() => {
    if (!KEY || !near || !ref.current) return;
    let cancelled = false;
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !ref.current) return;
        map.current = new google.maps.Map(ref.current, { center, zoom, mapId: MAP_ID, streetViewControl: false, mapTypeControl: false, fullscreenControl: true });
        info.current = new google.maps.InfoWindow();
        if (transit) new google.maps.TransitLayer().setMap(map.current);
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
    // The camera is set once; later prop changes only move pins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  useEffect(() => {
    if (!ready || !map.current) return;
    for (const m of markers.current) m.map = null;
    const { AdvancedMarkerElement } = google.maps.marker;
    const shown = pins.filter((p) => !category || p.categoryKey === category);
    markers.current = shown.map((p) => {
      const m = new AdvancedMarkerElement({ map: map.current, position: { lat: p.lat, lng: p.lng }, title: p.name, content: pinElement(!!p.verified) });
      m.addListener("click", () => {
        const div = document.createElement("div");
        div.className = "bia-popup";
        const strong = document.createElement("strong");
        strong.textContent = p.name;
        const a = document.createElement("a");
        a.href = p.href;
        a.textContent = openLabel;
        div.append(strong, document.createElement("br"), a);
        info.current?.setContent(div);
        info.current?.open({ map: map.current, anchor: m });
      });
      return m;
    });
    if (markCenter) markers.current.push(new AdvancedMarkerElement({ map: map.current, position: center, title, content: pinElement(true) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pins, category]);

  if (!KEY || failed) return <Embed {...props} />;
  return <div ref={ref} role="region" aria-label={title} className={`h-full w-full bg-grey ${className ?? ""}`} />;
}
