"use client";

import dynamic from "next/dynamic";
import type { CityMapProps } from "./CityMapInner";

/** MapLibre is never in the first-load bundle: it's fetched when the map mounts. */
export const CityMap = dynamic<CityMapProps>(() => import("./CityMapInner"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-grey" />,
});
