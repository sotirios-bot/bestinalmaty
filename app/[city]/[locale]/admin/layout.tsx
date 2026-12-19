import type { Metadata } from "next";
import Link from "next/link";
import { getHref } from "@/lib/city/links";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const NAV = [
  ["", "Overview"],
  ["/review", "Review queue"],
  ["/listings", "Listings"],
  ["/categories", "Categories"],
  ["/neighbourhoods", "Neighbourhoods"],
  ["/videos", "Videos"],
  ["/votes", "Votes & fraud"],
  ["/payments", "Payments"],
  ["/seed", "Seed import"],
  ["/messages", "Messages"],
  ["/audit", "Audit log"],
] as const;

/** Internal tool: English only, not translated. */
export default async function AdminLayout({ children }: LayoutProps<"/[city]/[locale]/admin">) {
  const href = await getHref();
  return (
    <div className="mx-auto grid max-w-[90rem] gap-8 px-4 py-8 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Admin" className="lg:sticky lg:top-24 lg:self-start">
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {NAV.map(([p, label]) => (
            <li key={p}>
              <Link href={href(`/admin${p}`)} className="block rounded-xl px-3 py-2 font-semibold hover:bg-grey" prefetch={false}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
