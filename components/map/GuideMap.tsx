"use client";

/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { HAS_MAPS_KEY, loadGoogleMaps, MAP_ID, useNearViewport } from "./google";
import { PIN_COLORS as COLORS, type PinColor } from "./pins";

export interface MapGroup {
  key: string;
  label: string;
  color: PinColor;
  /** Shown when the map opens (default true). */
  on?: boolean;
}

export interface MapItem {
  id: string;
  /** Number on the pin and in the list. Without one the place is a small labelled dot. */
  n?: number;
  name: string;
  group: string;
  lat: number;
  lng: number;
  /** One line in the popup. */
  summary?: string;
  /** Where the details are, usually an anchor on the page. */
  href?: string;
}

/** Brings the active pin to the front and marks it, so it shows bigger. */
function highlight(markers: Map<string, google.maps.marker.AdvancedMarkerElement>, active: string | null, items: MapItem[]) {
  for (const [id, mk] of markers) {
    (mk.content as HTMLElement).classList.toggle("is-active", id === active);
    mk.zIndex = id === active ? 100 : items.find((i) => i.id === id)?.n ? 10 : 1;
  }
}

/**
 * The guide map: numbered pins that match the numbered cards on the page, a
 * list beside the map, and switches for each group (and for metro and bus
 * lines). Names show on the map once zoomed in (or always, for a few places
 * far apart). Loads only when scrolled near. Without an API key Google still draws
 * the map in its development mode (dimmed, watermarked): fine for a preview.
 */
export function GuideMap({ items, groups, title, labels, transit = false, center, zoom = 12, alwaysLabels = false }: {
  items: MapItem[];
  groups: MapGroup[];
  title: string;
  labels: { list: string; details: string; directions: string; transit: string; preview: string };
  /** Offer a switch for Google's metro and bus lines. */
  transit?: boolean;
  center: { lat: number; lng: number };
  zoom?: number;
  /** Names on the map at every zoom (for a few places far apart); otherwise from zoom 14. */
  alwaysLabels?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const info = useRef<google.maps.InfoWindow | null>(null);
  const markers = useRef<Map<string, google.maps.marker.AdvancedMarkerElement>>(new Map());
  const transitLayer = useRef<google.maps.TransitLayer | null>(null);
  const [on, setOn] = useState<Set<string>>(() => new Set(groups.filter((g) => g.on !== false).map((g) => g.key)));
  const [showTransit, setShowTransit] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const near = useNearViewport(ref);
  const colorOf = (group: string) => groups.find((g) => g.key === group)?.color ?? "coral";
  const visible = items.filter((it) => on.has(it.group));

  const openPopup = (it: MapItem) => {
    const m = map.current;
    const mk = markers.current.get(it.id);
    if (!m || !mk) return;
    const div = document.createElement("div");
    div.className = "bia-popup";
    const strong = document.createElement("strong");
    strong.textContent = it.name;
    div.append(strong);
    if (it.summary) {
      const p = document.createElement("p");
      p.textContent = it.summary;
      div.append(p);
    }
    const row = document.createElement("div");
    if (it.href) {
      const a = document.createElement("a");
      a.href = it.href;
      a.textContent = labels.details;
      a.addEventListener("click", () => info.current?.close());
      row.append(a);
    }
    const d = document.createElement("a");
    d.href = `https://www.google.com/maps/dir/?api=1&destination=${it.lat},${it.lng}`;
    d.target = "_blank";
    d.rel = "noopener";
    d.textContent = labels.directions;
    row.append(d);
    div.append(row);
    info.current?.setContent(div);
    info.current?.open({ map: m, anchor: mk });
  };

  useEffect(() => {
    if (!near || !ref.current) return;
    let cancelled = false;
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !ref.current) return;
        const m = new google.maps.Map(ref.current, { center, zoom, mapId: MAP_ID, streetViewControl: false, mapTypeControl: false, fullscreenControl: true, clickableIcons: false });
        map.current = m;
        info.current = new google.maps.InfoWindow({ maxWidth: 280 });
        info.current.addListener("closeclick", () => setActive(null));
        transitLayer.current = new google.maps.TransitLayer();
        const box = ref.current;
        box.classList.toggle("bia-map-labels", alwaysLabels);
        const zoomLabels = () => box.classList.toggle("bia-map-zoomed", (m.getZoom() ?? 0) >= 14);
        m.addListener("zoom_changed", zoomLabels);
        zoomLabels();
        for (const it of items) {
          const el = document.createElement("div");
          el.className = it.n ? "bia-pin" : "bia-pin bia-pin-dot";
          const c = COLORS[colorOf(it.group)];
          el.style.setProperty("--pin-bg", c.bg);
          el.style.setProperty("--pin-fg", c.fg);
          const num = document.createElement("span");
          num.className = "bia-pin-n";
          if (it.n) num.textContent = String(it.n);
          const label = document.createElement("span");
          label.className = "bia-pin-label";
          label.textContent = it.name;
          el.append(num, label);
          const mk = new google.maps.marker.AdvancedMarkerElement({ position: { lat: it.lat, lng: it.lng }, title: it.name, content: el, zIndex: it.n ? 10 : 1, gmpClickable: true });
          mk.addListener("click", () => setActive(it.id));
          markers.current.set(it.id, mk);
        }
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
    // Built once; the switches below only show and hide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  // Show the switched-on groups and zoom to fit them.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const bounds = new google.maps.LatLngBounds();
    for (const it of items) {
      const show = on.has(it.group);
      const mk = markers.current.get(it.id);
      if (mk) mk.map = show ? m : null;
      if (show) bounds.extend({ lat: it.lat, lng: it.lng });
    }
    if (!bounds.isEmpty()) m.fitBounds(bounds, 48);
    info.current?.close();
    setActive(null);
  }, [ready, on, items]);

  useEffect(() => {
    if (ready) transitLayer.current?.setMap(showTransit ? map.current : null);
  }, [ready, showTransit]);

  // The active place: a bigger pin, its popup and its row in the list.
  useEffect(() => {
    if (!ready) return;
    highlight(markers.current, active, items);
    const it = items.find((i) => i.id === active);
    if (it) {
      openPopup(it);
      map.current?.panTo({ lat: it.lat, lng: it.lng });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, active]);

  const toggle = (key: string) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else next.add(key);
      return next;
    });

  const pick = (id: string) => {
    setActive(id);
    // On a phone the list is under the map: bring the map back into view.
    if (window.matchMedia("(max-width: 1023px)").matches) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div>
      {(groups.length > 1 || transit) && (
        <div role="group" aria-label={title} className="mb-4 flex flex-wrap gap-2">
          {groups.length > 1 &&
            groups.map((g) => {
              const pressed = on.has(g.key);
              return (
                <button
                  key={g.key}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => toggle(g.key)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-bold shadow-sm ring-1 transition ${pressed ? "bg-white ring-navy/30" : "bg-white/50 text-navy-300 ring-navy/10"}`}
                >
                  <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ background: pressed ? COLORS[g.color].bg : "#c9cfd6" }} />
                  {g.label}
                  <span className="text-navy-300">{items.filter((i) => i.group === g.key).length}</span>
                </button>
              );
            })}
          {transit && (
            <button
              type="button"
              aria-pressed={showTransit}
              onClick={() => setShowTransit((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-bold shadow-sm ring-1 transition ${showTransit ? "bg-navy text-white ring-navy" : "bg-white ring-navy/10"}`}
            >
              <span aria-hidden="true">🚇</span> {labels.transit}
            </button>
          )}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="h-[26rem] overflow-hidden rounded-[var(--radius-card)] bg-sand shadow-[var(--shadow-soft)] ring-1 ring-line sm:h-[34rem]">
          {failed ? (
            <iframe title={title} src={`https://maps.google.com/maps?ll=${center.lat},${center.lng}&z=${zoom}&output=embed`} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div ref={ref} role="region" aria-label={title} className="h-full w-full" />
          )}
        </div>
        <div className="rounded-[var(--radius-card)] bg-white p-3 shadow-[var(--shadow-soft)] ring-1 ring-line lg:h-[34rem] lg:overflow-y-auto">
          <p className="px-2 pb-2 pt-1 text-xs font-extrabold uppercase tracking-widest text-coral-700">{labels.list}</p>
          <ol className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {visible.map((it) => {
              const c = COLORS[colorOf(it.group)];
              return (
                <li key={it.id}>
                  <button
                    type="button"
                    onClick={() => pick(it.id)}
                    aria-current={active === it.id ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left font-semibold transition ${active === it.id ? "bg-yellow-100" : "hover:bg-cream"}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${it.n ? "h-7 w-7" : "ml-2 mr-2 h-3 w-3"}`}
                      style={{ background: c.bg, color: c.fg }}
                    >
                      {it.n}
                    </span>
                    <span className="min-w-0 leading-snug">{it.name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {!HAS_MAPS_KEY && <p className="mt-2 text-sm text-navy-300">{labels.preview}</p>}
    </div>
  );
}
