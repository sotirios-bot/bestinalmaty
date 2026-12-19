"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./worker";
import { Map as MapLibre, Marker, NavigationControl } from "maplibre-gl";
import { useEffect, useRef } from "react";
import { baseStyle } from "./style";

export interface PinPickerProps {
  center: [number, number];
  value: { lng: number; lat: number } | null;
  onChange: (p: { lng: number; lat: number }) => void;
  neighbourhoodsUrl?: string;
}

/** Click or drag to place the listing's pin. */
export default function PinPickerInner({ center, value, onChange, neighbourhoodsUrl }: PinPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const marker = useRef<Marker | null>(null);
  const map = useRef<MapLibre | null>(null);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!ref.current) return;
    const m = new MapLibre({ container: ref.current, style: baseStyle(), center: value ? [value.lng, value.lat] : center, zoom: value ? 16 : 12 });
    map.current = m;
    m.addControl(new NavigationControl({ showCompass: false }), "top-right");
    const mk = new Marker({ color: "#0B1F33", draggable: true });
    marker.current = mk;
    if (value) mk.setLngLat([value.lng, value.lat]).addTo(m);
    mk.on("dragend", () => {
      const p = mk.getLngLat();
      cb.current({ lng: Number(p.lng.toFixed(6)), lat: Number(p.lat.toFixed(6)) });
    });
    m.on("click", (e) => {
      mk.setLngLat(e.lngLat).addTo(m);
      cb.current({ lng: Number(e.lngLat.lng.toFixed(6)), lat: Number(e.lngLat.lat.toFixed(6)) });
    });
    if (neighbourhoodsUrl) {
      m.on("load", async () => {
        try {
          m.addSource("nb", { type: "geojson", data: await fetch(neighbourhoodsUrl).then((r) => r.json()) });
          m.addLayer({ id: "nb-line", type: "line", source: "nb", paint: { "line-color": "#0B1F33", "line-opacity": 0.5 } });
        } catch {
          /* optional */
        }
      });
    }
    return () => m.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Typed coordinates move the pin.
  useEffect(() => {
    if (!value || !map.current || !marker.current) return;
    marker.current.setLngLat([value.lng, value.lat]).addTo(map.current);
  }, [value]);

  return <div ref={ref} className="h-80 w-full overflow-hidden rounded-[var(--radius-card)] border-2 border-navy" />;
}
