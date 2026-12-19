"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { suggestAction, type Suggestion } from "@/app/actions/search";
import { CategoryIcon } from "@/components/ui/category-icons";
import { field } from "@/components/ui/styles";
import { track } from "@/lib/analytics/events";

export interface SearchBoxProps {
  categories: { key: string; label: string; href: string }[];
  listingPrefix: string;
  /** Picking mode (compare page): where a chosen place goes, with {slug}; categories are not suggested. */
  pickHref?: string;
  /** Places not to suggest (already picked). */
  exclude?: string[];
  labels: { label: string; placeholder: string; submit: string; noResults: string; categories: string; places: string };
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();

/** Categories whose name matches the typed text ("cafe" → Cafés, "hotels" → Hotels). */
function matchCategories(term: string, cats: SearchBoxProps["categories"]) {
  const t = norm(term);
  if (t.length < 2) return [];
  const stem = t.replace(/(es|s)$/, "");
  return cats.filter((c) => {
    const l = norm(c.label);
    return l.includes(t) || (stem.length >= 3 && l.includes(stem)) || l.split(/[\s&,]+/).some((w) => w.length >= 3 && t.includes(w.replace(/(es|s)$/, "")));
  });
}

/**
 * Search as you type: matching categories and places appear under the box.
 * Enter (or the button) opens the highlighted suggestion, else the best
 * matching category page. In picking mode it adds the top place instead.
 */
export function SearchBox({ categories, listingPrefix, labels, pickHref, exclude = [] }: SearchBoxProps) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [places, setPlaces] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [notFound, setNotFound] = useState(false);
  const seq = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  const cats = pickHref ? [] : matchCategories(q, categories).slice(0, 3);
  const shownPlaces = places.filter((p) => !exclude.includes(p.slug));
  const options = [
    ...cats.map((c) => ({ id: `c-${c.key}`, href: c.href, kind: "category" as const, title: c.label, sub: labels.categories, icon: c.key })),
    ...shownPlaces.map((p) => ({
      id: `p-${p.slug}`,
      href: pickHref ? pickHref.replace("{slug}", p.slug) : listingPrefix + p.slug,
      kind: "place" as const,
      title: p.name,
      sub: [categories.find((c) => c.key === p.categoryKey)?.label, p.neighbourhoodName].filter(Boolean).join(" · "),
      icon: p.categoryKey,
    })),
  ];

  useEffect(() => {
    const term = q.trim();
    const n = ++seq.current;
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaces([]);
      return;
    }
    const timer = setTimeout(async () => {
      const res = await suggestAction(term).catch(() => []);
      if (n === seq.current) setPlaces(res);
    }, 180);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function submit() {
    const term = q.trim();
    if (term.length < 2) return;
    track({ event: "search", search_term: term.slice(0, 100) });
    if (active >= 0 && options[active]) return go(options[active].href);
    if (pickHref) {
      if (options[0]) return go(options[0].href);
      setNotFound(true);
      setOpen(true);
      return;
    }
    const cat = cats[0] ?? categories.find((c) => c.key === places[0]?.categoryKey);
    if (cat) return go(cat.href);
    setNotFound(true);
    setOpen(true);
  }

  const listId = `${id}-list`;
  const showList = open && q.trim().length >= 2;
  return (
    <div ref={box} className="relative max-w-xl">
      <form
        role="search"
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor={`${id}-q`} className="sr-only">{labels.label}</label>
        <input
          id={`${id}-q`}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 && options[active] ? `${id}-${options[active].id}` : undefined}
          className={`${field} border-navy`}
          placeholder={labels.placeholder}
          autoComplete="off"
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(-1);
            setNotFound(false);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, options.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, -1));
            } else if (e.key === "Escape") setOpen(false);
          }}
        />
        <button type="submit" className="inline-flex shrink-0 items-center rounded-full bg-navy px-5 font-bold text-white" aria-label={labels.submit}>
          <Search className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
      {showList && (options.length > 0 || notFound) && (
        <ul
          id={listId}
          role="listbox"
          aria-label={labels.label}
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-96 overflow-auto rounded-[var(--radius-card)] border-2 border-navy bg-white p-1 shadow-[var(--shadow-pop)]"
        >
          {options.length === 0 && <li className="px-4 py-3 text-navy-300">{labels.noResults.replace("{q}", q.trim())}</li>}
          {options.map((o, i) => (
            <li
              key={o.id}
              id={`${id}-${o.id}`}
              role="option"
              aria-selected={i === active}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 ${i === active ? "bg-yellow" : "hover:bg-grey"}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(o.href)}
              onMouseEnter={() => setActive(i)}
            >
              <CategoryIcon categoryKey={o.icon} className="h-5 w-5 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate font-bold">{o.title}</span>
                {o.sub && <span className="block truncate text-sm text-navy-300">{o.sub}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
