import type { StyleSpecification } from "maplibre-gl";

const KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY;
export const hasMapTiler = !!KEY;

/**
 * MapTiler Streets with our colours when a key is set. Without one (local
 * preview), a plain style with only our own polygons and pins, so nothing
 * external is requested.
 */
export function baseStyle(): StyleSpecification | string {
  if (KEY) return `https://api.maptiler.com/maps/streets-v2/style.json?key=${KEY}`;
  return {
    version: 8,
    sources: {},
    layers: [{ id: "bg", type: "background", paint: { "background-color": "#eef0ea" } }],
  };
}

export const terrainSource = () => (KEY ? `https://api.maptiler.com/tiles/terrain-rgb-v2/tiles.json?key=${KEY}` : null);

export type DeviceTier = "full" | "lite" | "none";

/** WebGL2 + ≥4 cores + ≥4 GB → terrain and buildings; WebGL only → buildings; no WebGL → list. */
export function deviceTier(): DeviceTier {
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    const gl = gl2 ?? canvas.getContext("webgl");
    if (!gl) return "none";
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 2;
    const mem = nav.deviceMemory ?? 4;
    return gl2 && cores >= 4 && mem >= 4 ? "full" : "lite";
  } catch {
    return "none";
  }
}

export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
