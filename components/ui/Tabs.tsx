"use client";

import { Children, isValidElement, useId, useState } from "react";

/**
 * Accessible tabs. Every panel is in the HTML (crawlers and no-JS readers see
 * all of it); JS only hides the inactive ones.
 */
export function Tabs({ labels, children }: { labels: string[]; children: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const panels = Children.toArray(children).filter(isValidElement);
  return (
    <div>
      <div role="tablist" className="inline-flex flex-wrap gap-1 rounded-full border-2 border-navy bg-white p-1">
        {labels.map((l, i) => (
          <button
            key={l}
            role="tab"
            id={`${id}-t${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-p${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setActive((active + 1) % labels.length);
              if (e.key === "ArrowLeft") setActive((active - 1 + labels.length) % labels.length);
            }}
            className={`rounded-full px-5 py-2 font-bold transition ${active === i ? "bg-navy text-yellow" : "hover:bg-grey"}`}
          >
            {l}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={active !== i} className="mt-8">
          {p}
        </div>
      ))}
    </div>
  );
}
