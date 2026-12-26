"use client";

import type { ReactNode } from "react";

/**
 * The phone menu: a sheet under the header that fills the screen, so the page
 * does not show through. The header stays on screen between pages, so tapping
 * a link closes the menu.
 */
export function MobileMenuPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav
      aria-label={label}
      className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-line bg-white px-3 pb-10 pt-2"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) e.currentTarget.closest("details")?.removeAttribute("open");
      }}
    >
      <div className="mx-auto max-w-md">{children}</div>
    </nav>
  );
}
