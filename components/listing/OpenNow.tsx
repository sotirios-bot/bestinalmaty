"use client";

import { useEffect, useState } from "react";
import { isOpenAt, type HoursRow } from "@/lib/time";

/** "Open now" is worked out in the browser, so the page itself stays cacheable. */
export function OpenNow({ hours, timeZone, openLabel, closedLabel }: { hours: HoursRow[]; timeZone: string; openLabel: string; closedLabel: string }) {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const update = () => setOpen(isOpenAt(hours, new Date(), timeZone));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [hours, timeZone]);
  if (open == null || !hours.length) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${open ? "bg-[#d7f5dd] text-[#0b5c1e]" : "bg-grey text-navy-300"}`}>
      <span className={`h-2 w-2 rounded-full ${open ? "bg-[#14892f]" : "bg-navy-300"}`} aria-hidden="true" />
      {open ? openLabel : closedLabel}
    </span>
  );
}
