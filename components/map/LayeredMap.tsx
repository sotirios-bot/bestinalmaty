"use client";

/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { HAS_MAPS_KEY, loadGoogleMaps, MAP_ID, useNearViewport } from "./GoogleMap";

export interface LayerItem {
  id: string;
  /** Label on the map. */
  name: string;
  /** Full name in the popup, if the label is shortened. */
  title?: string;
  lat: number;
  lng: number;
  /** Shown in the popup. */
  comment?: string;
  href?: string;
  linkLabel?: string;
}

export interface MapLayer {
  key: string;
  label: string;
  /** area: yellow name label · sight: dot and name · place: small pin · transit: Google's metro and bus lines. */
  style: "area" | "sight" | "place" | "transit";
  items: LayerItem[];
  /** Shown when the map opens. */
  on?: boolean;
}

/** Puts a layer's markers on the map, or takes them off (map = null). */
function place(markers: google.maps.marker.AdvancedMarkerElement[] | undefined, map: google.maps.Map | null) {
  for (const mk of markers ?? []) mk.map = map;
}

/** Labels that may hide when they overlap a more important one. */
const OPTIONAL: Record<MapLayer["style"], boolean> = { area: false, sight: true, place: true, transit: false };

/**
 * A Google map with layers the visitor switches on and off. Areas and
 * landmarks carry their names on the map; a click opens a short comment.
 * Loads only when scrolled near. Without an API key Google still draws the
 * map in its development mode (dimmed, watermarked): fine for a preview.
 */
export function LayeredMap({
  center,
  zoom,
  title,
  layers,
  labels,
  fit = false,
}: {
  center: { lat: number; lng: number };
  zoom: number;
  title: string;
  layers: MapLayer[];
  labels: { layers: string; preview: string };
  /** Zoom to show every item of the layers that start switched on. */
  fit?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const info = useRef<google.maps.InfoWindow | null>(null);
  const markers = useRef<Record<string, google.maps.marker.AdvancedMarkerElement[]>>({});
  const transit = useRef<google.maps.TransitLayer | null>(null);
  const [on, setOn] = useState<Set<string>>(() => new Set(layers.filter((l) => l.on).map((l) => l.key)));
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const near = useNearViewport(ref);

  useEffect(() => {
    if (!near || !ref.current) return;
    let cancelled = false;
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !ref.current) return;
        const m = new google.maps.Map(ref.current, { center, zoom, mapId: MAP_ID, streetViewControl: false, mapTypeControl: false, fullscreenControl: true, clickableIcons: false });
        map.current = m;
        info.current = new google.maps.InfoWindow();
        transit.current = new google.maps.TransitLayer();
        const { AdvancedMarkerElement, PinElement } = google.maps.marker;
        for (const layer of layers) {
          if (layer.style === "transit") continue;
          markers.current[layer.key] = layer.items.map((it) => {
            let content: HTMLElement;
            if (layer.style === "place") {
              content = new PinElement({ background: "#0B1F33", borderColor: "#0B1F33", glyphColor: "#FEC50C", scale: 0.8 }).element;
            } else {
              content = document.createElement("div");
              content.className = layer.style === "area" ? "bia-area" : "bia-sight";
              content.textContent = it.name;
            }
            const mk = new AdvancedMarkerElement({
              position: { lat: it.lat, lng: it.lng },
              title: it.name,
              content,
              zIndex: layer.style === "area" ? 3 : layer.style === "sight" ? 2 : 1,
              collisionBehavior: OPTIONAL[layer.style] ? google.maps.CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY : google.maps.CollisionBehavior.REQUIRED,
            });
            mk.addListener("click", () => {
              const div = document.createElement("div");
              div.className = "bia-popup";
              const strong = document.createElement("strong");
              strong.textContent = it.title ?? it.name;
              div.append(strong);
              if (it.comment) {
                const p = document.createElement("p");
                p.textContent = it.comment;
                div.append(p);
              }
              if (it.href) {
                const a = document.createElement("a");
                a.href = it.href;
                a.textContent = it.linkLabel ?? it.name;
                div.append(a);
              }
              info.current?.setContent(div);
              info.current?.open({ map: m, anchor: mk });
            });
            return mk;
          });
        }
        if (fit) {
          const bounds = new google.maps.LatLngBounds();
          for (const l of layers) if (l.on) for (const it of l.items) bounds.extend({ lat: it.lat, lng: it.lng });
          if (!bounds.isEmpty()) m.fitBounds(bounds, 56);
        }
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
    // Built once; the layer switches below only show and hide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  useEffect(() => {
    if (!ready || !map.current) return;
    for (const layer of layers) {
      const show = on.has(layer.key);
      if (layer.style === "transit") transit.current?.setMap(show ? map.current : null);
      else place(markers.current[layer.key], show ? map.current : null);
    }
    if (!on.size) info.current?.close();
  }, [ready, on, layers]);

  const toggle = (key: string) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-navy-300">{labels.layers}</p>
      <div role="group" aria-label={labels.layers} className="mt-3 flex flex-wrap gap-2">
        {layers.map((l) => {
          const pressed = on.has(l.key);
          return (
            <button
              key={l.key}
              type="button"
              aria-pressed={pressed}
              onClick={() => toggle(l.key)}
              className={`inline-flex items-center gap-2 rounded-full border-2 border-navy px-4 py-2 font-bold transition-colors ${pressed ? "bg-navy text-white" : "bg-white hover:bg-yellow"}`}
            >
              <span aria-hidden="true" className={`h-3 w-3 rounded-full border-2 ${pressed ? "border-yellow bg-yellow" : "border-navy"}`} />
              {l.label}
              {l.style !== "transit" && <span className={pressed ? "text-white/70" : "text-navy-300"}>{l.items.length}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 h-[28rem] overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-grey sm:h-[34rem]">
        {failed ? (
          <iframe title={title} src={`https://maps.google.com/maps?ll=${center.lat},${center.lng}&z=${zoom}&output=embed`} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        ) : (
          <div ref={ref} role="region" aria-label={title} className="h-full w-full" />
        )}
      </div>
      {!HAS_MAPS_KEY && <p className="mt-2 text-sm text-navy-300">{labels.preview}</p>}
    </div>
  );
}
