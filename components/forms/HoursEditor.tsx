"use client";

import { Plus, X } from "lucide-react";

export type Slot = { weekday: number; opens: string; closes: string };

/** Per-day opening hours. Closing earlier than opening means past midnight. */
export function HoursEditor({ value, onChange, days, labels }: { value: Slot[]; onChange: (v: Slot[]) => void; days: string[]; labels: { closedDay: string; opens: string; closes: string; addHours: string } }) {
  return (
    <div className="space-y-2">
      {days.map((day, wd) => {
        const slots = value.filter((s) => s.weekday === wd);
        return (
          <div key={wd} className="grid grid-cols-[7rem_1fr] items-start gap-3 sm:grid-cols-[9rem_1fr]">
            <span className="pt-2 font-semibold">{day}</span>
            <div className="space-y-2">
              {slots.length === 0 && <span className="inline-block pt-2 text-sm text-navy-300">{labels.closedDay}</span>}
              {slots.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="time" aria-label={`${day} ${labels.opens}`} value={s.opens} onChange={(e) => onChange(value.map((x) => (x === s ? { ...x, opens: e.target.value } : x)))} className="rounded-lg border-2 border-navy/25 px-2 py-1" />
                  <span aria-hidden="true">–</span>
                  <input type="time" aria-label={`${day} ${labels.closes}`} value={s.closes} onChange={(e) => onChange(value.map((x) => (x === s ? { ...x, closes: e.target.value } : x)))} className="rounded-lg border-2 border-navy/25 px-2 py-1" />
                  <button type="button" onClick={() => onChange(value.filter((x) => x !== s))} className="rounded-full p-1 hover:bg-grey" aria-label={`${day}: ${labels.closedDay}`}>
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => onChange([...value, { weekday: wd, opens: "09:00", closes: "21:00" }])} className="inline-flex items-center gap-1 text-sm font-semibold underline">
                <Plus className="h-4 w-4" aria-hidden="true" /> {labels.addHours}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
