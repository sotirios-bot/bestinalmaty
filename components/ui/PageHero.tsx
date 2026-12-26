import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Photo } from "@/components/ui/Photo";
import { container } from "@/components/ui/styles";
import type { Photo as PhotoData } from "@/content/types";
import { typeset } from "@/lib/i18n/typeset";

/** Warm page header: breadcrumbs, a big title, a short lead and an optional photo. */
export function PageHero({ crumbs, emoji, title, lead, photo, photoAlt, children }: {
  crumbs: { name: string; href?: string }[];
  emoji?: string;
  title: string;
  lead?: ReactNode;
  photo?: PhotoData;
  photoAlt?: string;
  /** Quick links or buttons under the lead. */
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-yellow">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-coral/40 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-white/40 blur-3xl" />
      <div className={`${container} relative grid items-center gap-8 pb-12 pt-6 sm:pb-16 ${photo ? "lg:grid-cols-[1.25fr_1fr]" : ""}`}>
        <div>
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl">
            {emoji && <span aria-hidden="true" className="mr-3 inline-block">{emoji}</span>}
            {typeset(title)}
          </h1>
          {lead && <div className="mt-5 max-w-2xl text-lg font-medium sm:text-xl">{typeof lead === "string" ? typeset(lead) : lead}</div>}
          {children && <div className="mt-7">{children}</div>}
        </div>
        {photo && (
          <Photo photo={photo} alt={photoAlt ?? title} sizes="(min-width: 1024px) 40vw, 100vw" priority className="aspect-[4/3] w-full rounded-[2rem] shadow-[var(--shadow-lift)] ring-4 ring-white lg:rotate-1" />
        )}
      </div>
    </header>
  );
}

/** Round quick-jump links, e.g. to sections on the page. */
export function QuickLinks({ items, label }: { items: { href: string; label: string; emoji?: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((i) => (
        <a key={i.href} href={i.href} className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-bold shadow-sm transition hover:-translate-y-0.5 hover:bg-white">
          {i.emoji && <span aria-hidden="true">{i.emoji}</span>}
          {i.label}
        </a>
      ))}
    </nav>
  );
}

/** Big tiles for the main things on a page: a link to a section or to another page. */
export function QuickTiles({ items, label }: { items: { href: string; label: string; emoji: string; note?: string }[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((i, n) => (
          // An odd number of tiles: on phones the last one takes the whole row.
          <li key={i.href} className={items.length % 2 && n === items.length - 1 ? "col-span-2 sm:col-span-1" : undefined}>
            <a href={i.href} className="flex h-full flex-col gap-1 rounded-2xl bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[var(--shadow-soft)]">
              <span aria-hidden="true" className="text-3xl">{i.emoji}</span>
              <span className="text-lg font-extrabold leading-tight">{i.label}</span>
              {i.note && <span className="text-sm text-navy-300">{i.note}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
