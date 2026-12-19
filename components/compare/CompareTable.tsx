import Link from "next/link";
import { X } from "lucide-react";

export interface CompareColumn {
  key: string;
  title: string;
  href: string;
  removeHref: string;
  cells: React.ReactNode[];
}

/** Side-by-side table: one column per item, one row per fact. Scrolls sideways on phones. */
export function CompareTable({ rows, columns, removeLabel }: { rows: string[]; columns: CompareColumn[]; removeLabel: string }) {
  return (
    <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border-2 border-navy bg-white">
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <thead>
          <tr>
            <th scope="col" className="w-40 p-4"><span className="sr-only">—</span></th>
            {columns.map((c) => (
              <th key={c.key} scope="col" className="p-4 align-top">
                <Link href={c.href} className="text-lg font-extrabold underline-offset-4 hover:underline">{c.title}</Link>
                <Link href={c.removeHref} className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-navy-300 hover:text-navy" prefetch={false}>
                  <X className="h-3 w-3" aria-hidden="true" />
                  {removeLabel}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r} className="border-t-2 border-line">
              <th scope="row" className="p-4 text-sm font-bold text-navy-300">{r}</th>
              {columns.map((c) => <td key={c.key} className="p-4 align-top">{c.cells[i]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const scoreText = (score: number | null, votes: number) => (score == null || votes === 0 ? "—" : `${Math.round(score)}`);
