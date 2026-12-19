/** Shared class strings, so buttons and fields look the same everywhere. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy bg-navy px-5 py-2.5 font-bold text-white transition hover:bg-navy-700 disabled:opacity-50",
  yellow:
    "inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy bg-yellow px-5 py-2.5 font-bold text-navy shadow-[0_3px_0_0_var(--color-navy)] transition hover:-translate-y-0.5 hover:bg-yellow-600 disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy bg-white px-5 py-2.5 font-bold text-navy transition hover:bg-grey disabled:opacity-50",
  small: "inline-flex items-center gap-1.5 rounded-full border-2 border-navy bg-white px-3 py-1 text-sm font-semibold hover:bg-grey",
};

export const field =
  "w-full rounded-xl border-2 border-navy/25 bg-white px-4 py-2.5 text-navy placeholder:text-navy-300 focus:border-navy focus:outline-none";
export const label = "block text-sm font-bold";
export const help = "mt-1 text-sm text-navy-300";
export const errorText = "mt-1 text-sm font-semibold text-[#b42318]";
export const card = "rounded-[var(--radius-card)] border-2 border-navy bg-white";
export const container = "mx-auto max-w-7xl px-4 sm:px-6";
