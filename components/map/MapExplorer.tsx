"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { List, Map as MapIcon, PlayCircle, BadgeCheck } from "lucide-react";
import { track } from "@/lib/analytics/events";
import { CityMap } from "./CityMap";
import type { CityMapConfig, MapLabels, PinFeature } from "./types";

export interface ExplorerLabels extends MapLabels {
  all: string;
  list: string;
  mapView: string;
  results: string;
  noWebgl: string;
  legendPaid: string;
  legendVideo: string;
  filters: string;
  categories: Record<string, string>;
}

/** /map: category chips, the map, and the same results as an accessible list. */
export function MapExplorer({
  config,
  pins,
  categories,
  labels,
  listingPrefix,
  neighbourhoodPrefix,
}: {
  config: CityMapConfig;
  pins: PinFeature[];
  categories: { key: string; count: number }[];
  labels: ExplorerLabels;
  listingPrefix: string;
  neighbourhoodPrefix: string;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  const [noGl, setNoGl] = useState(false);
  const visible = useMemo(() => pins.filter((p) => !category || p.categoryKey === category).sort((a, b) => (b.score ?? -1) - (a.score ?? -1)), [pins, category]);
  const showList = view === "list" || noGl;

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col">
      <div className="flex items-center gap-2 overflow-x-auto border-b-2 border-navy bg-white px-4 py-3" role="toolbar" aria-label={labels.filters}>
        <Chip active={!category} onClick={() => setCategory(null)}>{labels.all}</Chip>
        {categories.map((c) => (
          <Chip
            key={c.key}
            active={category === c.key}
            onClick={() => {
              setCategory(c.key);
              track({ event: "filter_category", category: c.key });
            }}
          >
            {labels.categories[c.key] ?? c.key} <span className="text-navy-300">{c.count}</span>
          </Chip>
        ))}
        <button
          type="button"
          onClick={() => setView(view === "map" ? "list" : "map")}
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-navy px-4 py-1.5 text-sm font-bold text-white lg:hidden"
        >
          {view === "map" ? <List className="h-4 w-4" aria-hidden="true" /> : <MapIcon className="h-4 w-4" aria-hidden="true" />}
          {view === "map" ? labels.list : labels.mapView}
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1">
        <aside className={`${showList ? "flex" : "hidden"} w-full flex-col overflow-y-auto border-r-2 border-navy bg-white lg:flex lg:w-96`} aria-label={labels.list}>
          {noGl && <p className="m-4 rounded-xl bg-yellow p-3 text-sm font-semibold">{labels.noWebgl}</p>}
          <p className="px-4 pt-4 text-sm font-semibold text-navy-300" aria-live="polite">{labels.results.replace("{n}", String(visible.length))}</p>
          <ul className="divide-y divide-line">
            {visible.map((p) => (
              <li key={p.slug}>
                <Link href={listingPrefix + p.slug} className="flex items-center gap-3 px-4 py-3 hover:bg-grey" prefetch={false}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-navy text-sm font-extrabold tabular-nums ${p.score == null ? "bg-white" : "bg-yellow"}`}>
                    {p.score == null ? <span className="text-[0.55rem] uppercase">{labels.newLabel}</span> : Math.round(p.score)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{p.name}</span>
                    <span className="flex items-center gap-2 text-xs text-navy-300">
                      {labels.categories[p.categoryKey]}
                      {p.verified && <BadgeCheck className="h-3.5 w-3.5 text-navy" aria-label={labels.legendPaid} />}
                      {p.hasVideo && <PlayCircle className="h-3.5 w-3.5 text-navy" aria-label={labels.legendVideo} />}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        {!noGl && (
          <div className={`${view === "list" ? "hidden lg:block" : "block"} relative flex-1`}>
            <CityMap
              config={config}
              mode="full"
              labels={labels}
              pins={pins}
              category={category}
              neighbourhoodsUrl="/api/map/neighbourhoods"
              listingPrefix={listingPrefix}
              neighbourhoodPrefix={neighbourhoodPrefix}
              onUnavailable={() => setNoGl(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-navy px-3.5 py-1.5 text-sm font-bold transition ${active ? "bg-navy text-yellow" : "bg-white hover:bg-yellow"}`}
    >
      {children}
    </button>
  );
}
