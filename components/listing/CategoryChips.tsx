import Link from "next/link";
import { CategoryIcon } from "@/components/ui/category-icons";
import type { MessageKey, Translator } from "@/lib/i18n/messages";

/** Category links as chips (no JS). */
export function CategoryChips({ categories, active, t, href, showCounts = true }: { categories: { key: string; count: number }[]; active?: string; t: Translator; href: (p: string) => string; showCounts?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {categories.map((c) => {
        const on = c.key === active;
        return (
          <li key={c.key}>
            <Link
              href={href(`/c/${c.key}`)}
              aria-current={on ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full border-2 border-navy px-4 py-2 font-bold transition hover:-translate-y-0.5 ${on ? "bg-navy text-yellow" : "bg-white hover:bg-yellow"}`}
            >
              <CategoryIcon categoryKey={c.key} className="h-4 w-4" />
              {t(`categories.${c.key}` as MessageKey)}
              {showCounts && c.count > 0 && <span className={on ? "text-yellow/70" : "text-navy-300"}>{c.count}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
