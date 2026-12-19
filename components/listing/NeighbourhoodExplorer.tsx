"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CityMap } from "@/components/map/CityMap";
import type { CityMapProps } from "@/components/map/CityMapInner";
import { CategoryIcon } from "@/components/ui/category-icons";

export interface ExplorerCategory {
  key: string;
  label: string;
  count: number;
}

/**
 * Neighbourhood page: a map and one button per category. Choosing a category
 * shows only its places, on the map and in the list. The choice is kept in the
 * URL hash (#cafes) so it can be shared.
 */
export function NeighbourhoodExplorer({
  categories,
  sections,
  map,
  labels,
}: {
  categories: ExplorerCategory[];
  /** Server-rendered listing sections, one per category key. */
  sections: Record<string, ReactNode>;
  map: Omit<CityMapProps, "category" | "mode">;
  labels: { all: string; empty: string; choose: string };
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      setActive(categories.some((c) => c.key === h) ? h : null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [categories]);

  function choose(key: string | null) {
    setActive(key);
    history.replaceState(null, "", key ? `#${key}` : window.location.pathname + window.location.search);
  }

  const total = categories.reduce((n, c) => n + c.count, 0);
  const shown = active ? categories.filter((c) => c.key === active) : categories.filter((c) => c.count > 0);
  const chip = (on: boolean) =>
    `inline-flex items-center gap-2 rounded-full border-2 border-navy px-4 py-2 font-bold transition-colors ${on ? "bg-navy text-white" : "bg-white hover:bg-yellow"}`;

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-navy-300">{labels.choose}</p>
      <div role="group" aria-label={labels.choose} className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={active === null} className={chip(active === null)} onClick={() => choose(null)}>
          {labels.all} <span className={active === null ? "text-white/70" : "text-navy-300"}>{total}</span>
        </button>
        {categories.map((c) => (
          <button key={c.key} type="button" aria-pressed={active === c.key} className={chip(active === c.key)} onClick={() => choose(c.key)}>
            <CategoryIcon categoryKey={c.key} className="h-4 w-4" aria-hidden="true" />
            {c.label} <span className={active === c.key ? "text-white/70" : "text-navy-300"}>{c.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="h-80 overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-white lg:sticky lg:top-24 lg:h-[34rem]">
          <CityMap {...map} mode="hero" category={active} />
        </div>
        <div className="space-y-12" aria-live="polite">
          {shown.length === 0 || (active && !categories.find((c) => c.key === active)?.count) ? (
            <p className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-6 text-lg">{labels.empty}</p>
          ) : (
            shown.map((c) => <div key={c.key}>{sections[c.key]}</div>)
          )}
        </div>
      </div>
    </div>
  );
}
