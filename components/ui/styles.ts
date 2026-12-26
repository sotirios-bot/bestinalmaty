/** Shared class strings, so buttons, cards and fields look the same everywhere. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-2.5 font-bold text-white transition hover:bg-navy-700 disabled:opacity-50",
  yellow:
    "inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy bg-yellow px-5 py-2.5 font-bold text-navy shadow-[var(--shadow-pop)] transition hover:-translate-y-0.5 hover:bg-yellow-600 active:translate-y-0.5 active:shadow-none disabled:opacity-50",
  coral:
    "inline-flex items-center justify-center gap-2 rounded-full bg-coral px-5 py-2.5 font-bold text-navy transition hover:brightness-105 disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full border border-navy/20 bg-white px-5 py-2.5 font-bold text-navy transition hover:border-navy/40 hover:bg-cream disabled:opacity-50",
  small: "inline-flex items-center gap-1.5 rounded-full border border-navy/15 bg-white px-3 py-1.5 text-sm font-semibold transition hover:border-navy/35 hover:bg-cream",
};

export const field =
  "w-full rounded-2xl border border-navy/20 bg-white px-4 py-3 text-navy placeholder:text-navy-300 focus:border-navy focus:outline-none focus:ring-2 focus:ring-yellow";
export const label = "block text-sm font-bold";
export const help = "mt-1 text-sm text-navy-300";
export const errorText = "mt-1 text-sm font-semibold text-[#b42318]";
/** White card on the cream page. */
export const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]";
/** A card that is a link: lifts a little on hover. */
export const cardLink = `${card} transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]`;
export const container = "mx-auto max-w-7xl px-4 sm:px-6";
/** Small rounded label: "Popular", "Verified", a category. */
export const chip = "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold";
