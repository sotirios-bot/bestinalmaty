export type PinColor = "coral" | "navy" | "yellow";

/** Pin colours on the guide maps, shared by the map pins and the numbered cards. */
export const PIN_COLORS: Record<PinColor, { bg: string; fg: string }> = {
  coral: { bg: "#f07c5c", fg: "#0b1f33" },
  navy: { bg: "#0b1f33", fg: "#ffffff" },
  yellow: { bg: "#fec50c", fg: "#0b1f33" },
};

/** The number badge on a card, in the same colour as its pin on the map. */
export function PinBadge({ n, color, className = "" }: { n: number; color: PinColor; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-extrabold shadow-[var(--shadow-soft)] ring-2 ring-white ${className}`}
      style={{ background: PIN_COLORS[color].bg, color: PIN_COLORS[color].fg }}
    >
      {n}
    </span>
  );
}
