"use client";

import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

export interface LanguageOption {
  locale: string;
  /** The language's own name, e.g. "Русский". */
  name: string;
  /** hreflang / lang tag, e.g. "zh-Hans". */
  tag: string;
}

/**
 * Language menu. Never redirects by browser language: visitors choose.
 * Links point at each language's home page until the menu is opened, then at
 * the same page in that language (read from the address bar, so prerendered
 * pages and rewrites never disagree).
 */
export function LanguageMenu({
  current,
  options,
  defaultLocale,
  label,
  short,
  variant = "desktop",
}: {
  current: string;
  options: LanguageOption[];
  defaultLocale: string;
  label: string;
  short: string;
  variant?: "desktop" | "mobile";
}) {
  const [path, setPath] = useState<string | null>(null);
  const prefixes = options.map((o) => o.locale).filter((l) => l !== defaultLocale);

  function hrefFor(locale: string): string {
    const home = locale === defaultLocale ? "/" : `/${locale}`;
    if (path === null) return home;
    const parts = path.split("/").filter(Boolean);
    if (parts.length && prefixes.includes(parts[0])) parts.shift();
    const rest = parts.length ? `/${parts.join("/")}` : "";
    return locale === defaultLocale ? rest || "/" : `/${locale}${rest}`;
  }
  const sync = () => setPath(window.location.pathname);

  const list = (
    <ul className={variant === "desktop" ? "w-44 rounded-[var(--radius-card)] border border-line bg-white p-1 shadow-[var(--shadow-lift)]" : "ml-3 border-l-2 border-line pl-2"}>
      {options.map((o) => (
        <li key={o.locale}>
          <a
            href={hrefFor(o.locale)}
            hrefLang={o.tag}
            lang={o.tag}
            aria-current={o.locale === current ? "true" : undefined}
            onFocus={sync}
            className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2 font-semibold hover:bg-coral-50 focus:bg-coral-50"
          >
            {o.name}
            {o.locale === current && <Check className="h-4 w-4" aria-hidden="true" />}
          </a>
        </li>
      ))}
    </ul>
  );

  if (variant === "mobile") {
    return (
      <details className="group/lang" onToggle={sync}>
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl px-4 py-3 font-semibold hover:bg-cream [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <Globe className="h-4 w-4" aria-hidden="true" /> {label}
          </span>
          <ChevronDown className="h-4 w-4 group-open/lang:rotate-180" aria-hidden="true" />
        </summary>
        {list}
      </details>
    );
  }

  return (
    <div className="group relative" onPointerEnter={sync} onFocus={sync}>
      <button type="button" aria-haspopup="true" aria-label={label} className="inline-flex items-center gap-1 rounded-full px-3 py-2 font-semibold hover:bg-navy/5 group-focus-within:bg-navy/5">
        <Globe className="h-4 w-4" aria-hidden="true" /> {short}
        <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
      </button>
      <div className="invisible absolute right-0 top-full z-50 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">{list}</div>
    </div>
  );
}
