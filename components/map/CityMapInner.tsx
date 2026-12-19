"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./worker";
import { Map as MapLibre, NavigationControl, Popup, type GeoJSONSource, type Map as MlMap, type MapLayerMouseEvent } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/events";
import { addPinImages } from "./pins";
import { baseStyle, deviceTier, hasMapTiler, prefersReducedMotion, terrainSource } from "./style";
import type { CityMapConfig, MapLabels, PinFeature } from "./types";

export interface CityMapProps {
  config: CityMapConfig;
  mode: "hero" | "full" | "mini";
  labels: MapLabels;
  neighbourhoodsUrl?: string | null;
  pins: PinFeature[];
  category?: string | null;
  flyover?: boolean;
  focus?: { bbox?: [number, number, number, number]; point?: [number, number]; neighbourhoodSlug?: string };
  /** Public path prefixes, e.g. "/p/" and "/n/" (locale already applied). */
  listingPrefix: string;
  neighbourhoodPrefix: string;
  /** Called when WebGL isn't available, so the parent can show the list. */
  onUnavailable?: () => void;
  onNeighbourhoodClick?: (slug: string) => void;
  className?: string;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function pinsToGeoJSON(pins: PinFeature[], category?: string | null): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: pins
      .filter((p) => !category || p.categoryKey === category)
      .map((p) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [p.lng, p.lat] },
        properties: { slug: p.slug, name: p.name, verified: p.verified, video: p.hasVideo, score: p.score == null ? null : Math.round(p.score), category: p.categoryKey },
      })),
  };
}

export default function CityMapInner(props: CityMapProps) {
  const { config, mode, labels } = props;
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const [flying, setFlying] = useState(false);
  const [ready, setReady] = useState(false);
  const [tip, setTip] = useState<{ x: number; y: number; name: string; count: number; score: number | null } | null>(null);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    if (!container.current) return;
    const tier = deviceTier();
    if (tier === "none") {
      latest.current.onUnavailable?.();
      return;
    }
    const reduced = prefersReducedMotion();
    const doFly = !!props.flyover && !reduced;
    const start = doFly ? config.flyoverFrom : config.camera;
    let map: MlMap;
    try {
      map = new MapLibre({
        container: container.current,
        style: baseStyle(),
        center: start.center,
        zoom: start.zoom,
        pitch: mode === "mini" ? 0 : start.pitch,
        bearing: mode === "mini" ? 0 : start.bearing,
        maxBounds: [
          [config.bounds[0] - 0.3, config.bounds[1] - 0.3],
          [config.bounds[2] + 0.3, config.bounds[3] + 0.3],
        ],
        maxPitch: 80,
        attributionControl: hasMapTiler ? { compact: true } : false,
        cooperativeGestures: mode !== "full",
        interactive: true,
      });
    } catch {
      latest.current.onUnavailable?.();
      return;
    }
    mapRef.current = map;
    if (mode !== "mini") map.addControl(new NavigationControl({ visualizePitch: true }), "top-right");

    map.on("load", async () => {
      addPinImages(map);

      if (hasMapTiler && mode !== "mini") {
        const terrain = terrainSource();
        if (tier === "full" && terrain) {
          map.addSource("terrain", { type: "raster-dem", url: terrain, tileSize: 256 });
          map.setTerrain({ source: "terrain", exaggeration: 1.3 });
        }
        const vector = Object.entries(map.getStyle().sources).find(([, s]) => s.type === "vector")?.[0];
        if (vector) {
          try {
            map.addLayer({
              id: "bia-buildings",
              type: "fill-extrusion",
              source: vector,
              "source-layer": "building",
              minzoom: 13,
              paint: {
                "fill-extrusion-color": "#d9d6cc",
                "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
                "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
                "fill-extrusion-opacity": 0.75,
              },
            });
          } catch {
            /* style without buildings */
          }
        }
      }

      if (latest.current.neighbourhoodsUrl) {
        try {
          const fc = await fetch(latest.current.neighbourhoodsUrl).then((r) => r.json());
          map.addSource("nb", { type: "geojson", data: fc });
          map.addLayer({
            id: "nb-fill",
            type: "fill",
            source: "nb",
            paint: {
              "fill-color": ["case", ["==", ["get", "slug"], latest.current.focus?.neighbourhoodSlug ?? ""], "#FEC50C", "#0B1F33"],
              "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.35, ["==", ["get", "slug"], latest.current.focus?.neighbourhoodSlug ?? ""], 0.3, 0.08],
            },
          });
          map.addLayer({ id: "nb-line", type: "line", source: "nb", paint: { "line-color": "#0B1F33", "line-width": 1.2, "line-opacity": 0.6 } });

          let hovered: string | number | undefined;
          map.on("mousemove", "nb-fill", (e: MapLayerMouseEvent) => {
            const f = e.features?.[0];
            if (!f) return;
            if (hovered !== undefined) map.setFeatureState({ source: "nb", id: hovered }, { hover: false });
            hovered = f.id;
            if (hovered !== undefined) map.setFeatureState({ source: "nb", id: hovered }, { hover: true });
            map.getCanvas().style.cursor = "pointer";
            setTip({ x: e.point.x, y: e.point.y, name: String(f.properties.name), count: Number(f.properties.count), score: f.properties.score == null || f.properties.score === "null" ? null : Number(f.properties.score) });
          });
          map.on("mouseleave", "nb-fill", () => {
            if (hovered !== undefined) map.setFeatureState({ source: "nb", id: hovered }, { hover: false });
            hovered = undefined;
            map.getCanvas().style.cursor = "";
            setTip(null);
          });
          map.on("click", "nb-fill", (e) => {
            const f = e.features?.[0];
            if (!f || map.queryRenderedFeatures(e.point, { layers: ["pins", "clusters"] }).length) return;
            const slug = String(f.properties.slug);
            track({ event: "map_interact", action: "microdistrict_click", neighbourhood: slug });
            if (latest.current.onNeighbourhoodClick) latest.current.onNeighbourhoodClick(slug);
            else window.location.href = latest.current.neighbourhoodPrefix + slug;
          });
        } catch {
          /* polygons are optional */
        }
      }

      map.addSource("pins", {
        type: "geojson",
        data: pinsToGeoJSON(latest.current.pins, latest.current.category),
        cluster: mode !== "mini",
        clusterMaxZoom: 14,
        clusterRadius: 44,
      });
      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "pins",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#FEC50C",
          "circle-stroke-color": "#0B1F33",
          "circle-stroke-width": 2,
          "circle-radius": ["step", ["get", "point_count"], 14, 10, 18, 50, 24],
        },
      });
      if (hasMapTiler) {
        map.addLayer({
          id: "cluster-count",
          type: "symbol",
          source: "pins",
          filter: ["has", "point_count"],
          layout: { "text-field": ["get", "point_count_abbreviated"], "text-size": 12, "text-font": ["Noto Sans Bold"] },
          paint: { "text-color": "#0B1F33" },
        });
      }
      map.addLayer({
        id: "pins",
        type: "symbol",
        source: "pins",
        filter: ["!", ["has", "point_count"]],
        layout: {
          "icon-image": ["case", ["get", "verified"], ["case", ["get", "video"], "pin-paid-video", "pin-paid"], ["case", ["get", "video"], "pin-video", "pin"]],
          "icon-anchor": "bottom",
          "icon-allow-overlap": true,
          "symbol-sort-key": ["case", ["get", "verified"], 0, 1],
        },
      });
      map.on("click", "clusters", async (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const zoom = await (map.getSource("pins") as GeoJSONSource).getClusterExpansionZoom(f.properties.cluster_id);
        map.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom });
      });
      map.on("click", "pins", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const p = f.properties;
        const score = p.score == null || p.score === "null" ? labels.newLabel : `${labels.score} ${p.score}`;
        new Popup({ closeButton: true, offset: 28, maxWidth: "260px" })
          .setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number])
          .setHTML(`<div class="bia-popup"><strong>${esc(String(p.name))}</strong><br><span>${esc(score)}</span><br><a href="${esc(latest.current.listingPrefix + p.slug)}">${esc(labels.open)} →</a></div>`)
          .addTo(map);
      });
      for (const layer of ["pins", "clusters"]) {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      }

      const focus = latest.current.focus;
      if (focus?.bbox) map.fitBounds([[focus.bbox[0], focus.bbox[1]], [focus.bbox[2], focus.bbox[3]]], { padding: 40, duration: 0, pitch: mode === "mini" ? 0 : 45 });
      else if (focus?.point) map.jumpTo({ center: focus.point, zoom: 15.5 });

      setReady(true);
      if (doFly) {
        setFlying(true);
        map.flyTo({ ...config.camera, duration: 7000, curve: 1.2, essential: false });
        map.once("moveend", () => setFlying(false));
      }
    });

    map.on("error", () => {
      /* tile errors are non-fatal */
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // The map is created once; later prop changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Category filter changes update the pin source.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource("pins") as GeoJSONSource | undefined)?.setData(pinsToGeoJSON(props.pins, props.category));
  }, [props.pins, props.category, ready]);

  function skip() {
    const map = mapRef.current;
    if (!map) return;
    map.stop();
    map.jumpTo(config.camera);
    setFlying(false);
    track({ event: "map_interact", action: "skip_flyover" });
  }

  return (
    <div className={`relative h-full w-full ${props.className ?? ""}`}>
      {/* Inline style: maplibre-gl.css sets .maplibregl-map { position: relative } and would beat a utility class. */}
      <div ref={container} style={{ position: "absolute", inset: 0 }} />
      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-semibold text-navy-300">{labels.loading}</div>
      )}
      {!hasMapTiler && ready && mode !== "mini" && (
        <p className="absolute bottom-2 left-2 max-w-[80%] rounded-lg bg-white/90 px-2 py-1 text-xs">{labels.noKey}</p>
      )}
      {flying && (
        <button type="button" onClick={skip} className="absolute bottom-4 right-4 rounded-full border-2 border-navy bg-white px-4 py-2 text-sm font-bold shadow-[0_3px_0_0_var(--color-navy)]">
          {labels.skip}
        </button>
      )}
      {tip && (
        <div className="pointer-events-none absolute z-10 rounded-xl border-2 border-navy bg-white px-3 py-2 text-sm shadow-[0_3px_0_0_var(--color-navy)]" style={{ left: tip.x + 12, top: tip.y + 12 }}>
          <strong className="block">{tip.name}</strong>
          <span>
            {tip.count} {labels.places} · {tip.score == null ? labels.newLabel : `${labels.score} ${tip.score}`}
          </span>
        </div>
      )}
    </div>
  );
}
