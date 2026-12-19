/** Time helpers that respect the city's timezone (Asia/Almaty for v1). */

function parts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return {
    year: p.year,
    month: p.month,
    day: p.day,
    hour: Number(p.hour),
    minute: Number(p.minute),
    /** 0 = Monday … 6 = Sunday */
    weekday: weekdays.indexOf(p.weekday),
  };
}

/** Calendar month in the city's timezone, e.g. "2026-12". Drives monthly votes. */
export function monthKey(date: Date, timeZone: string): string {
  const p = parts(date, timeZone);
  return `${p.year}-${p.month}`;
}

export function previousMonthKey(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function localDate(date: Date, timeZone: string): string {
  const p = parts(date, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

export interface HoursRow {
  /** 0 = Monday … 6 = Sunday */
  weekday: number;
  /** "HH:MM" or "HH:MM:SS" */
  opens: string;
  closes: string;
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/**
 * Whether a place is open at `date` in its timezone. Handles past-midnight
 * hours (closes <= opens means it closes the next day; 00:00–00:00 = 24 h).
 */
export function isOpenAt(hours: HoursRow[], date: Date, timeZone: string): boolean {
  const p = parts(date, timeZone);
  const now = p.hour * 60 + p.minute;
  const yesterday = (p.weekday + 6) % 7;
  for (const h of hours) {
    const o = toMin(h.opens);
    const c = toMin(h.closes);
    if (h.weekday === p.weekday) {
      if (c > o ? now >= o && now < c : now >= o) return true;
    }
    if (h.weekday === yesterday && c <= o && now < c) return true;
  }
  return false;
}

export const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** "09:00:00" → "09:00" */
export const hhmm = (t: string) => t.slice(0, 5);
