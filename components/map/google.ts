"use client";

/// <reference types="google.maps" />
import { useEffect, useState, type RefObject } from "react";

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
