"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/events";
import { CityMap } from "./CityMap";
import type { CityMapConfig, MapLabels, PinFeature } from "./types";

/**
 * Homepage hero. The server-rendered poster (children) is the LCP element;
 * the WebGL map mounts on top once the browser is idle, then flies in from
 * the mountains.
 */
export function HeroMap({
  config,
  pins,
  labels,
  listingPrefix,
  neighbourhoodPrefix,
  children,
}: {
  config: CityMapConfig;
  pins: PinFeature[];
  labels: MapLabels;
  listingPrefix: string;
  neighbourhoodPrefix: string;
  children: React.ReactNode;
}) {
  const [mount, setMount] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const start = () => setMount(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 2500 });
      return () => (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
    }
    const t = setTimeout(start, 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative h-full w-full">
      {children}
      {mount && !failed && (
        <div className="absolute inset-0 animate-[rise_500ms_ease-out_both]" onPointerDown={() => track({ event: "map_interact", action: "open" })}>
          <CityMap
            config={config}
            mode="hero"
            flyover
            labels={labels}
            pins={pins}
            neighbourhoodsUrl="/api/map/neighbourhoods"
            listingPrefix={listingPrefix}
            neighbourhoodPrefix={neighbourhoodPrefix}
            onUnavailable={() => setFailed(true)}
          />
        </div>
      )}
    </div>
  );
}
