import { Suspense } from "react";
import Link from "next/link";
import { updateListingAction } from "@/app/actions/admin";
import { AdminPage, smallBtn, smallInput } from "@/components/admin/ui";
import { adminListings, neighbourhoodOptions } from "@/lib/admin/queries";
import { getHref } from "@/lib/city/links";
import { getCity } from "@/lib/city/server";

const STATUSES = ["seeded", "pending_review", "live", "rejected", "suspended"];

export default function ListingsAdmin({ searchParams }: PageProps<"/[locale]/admin/listings">) {
  return (
    <AdminPage title="Listings">
      <Suspense>
        <List searchParams={searchParams} />
      </Suspense>
    </AdminPage>
  );
}

async function List({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const filter = typeof sp.filter === "string" ? sp.filter : "";
  const [city, href] = await Promise.all([getCity(), getHref()]);
  const [list, nbs] = await Promise.all([adminListings(city.slug, q, filter), neighbourhoodOptions(city.slug)]);
  return (
    <>
      <form className="flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={q} placeholder="Name or slug" className={smallInput} />
        <select name="filter" defaultValue={filter} className={smallInput}>
          <option value="">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          <option value="paid">paid tier</option>
          <option value="flagged">neighbourhood flagged</option>
        </select>
        <button className={smallBtn}>Filter</button>
      </form>
      <p className="mt-2 text-sm text-navy-300">{list.length} shown (max 100).</p>
      <ul className="mt-4 space-y-3">
        {list.map((l) => (
          <li key={l.id}>
            <details className="rounded-2xl border-2 border-navy/15 bg-white p-3">
              <summary className="cursor-pointer">
                <strong>{l.name}</strong> <span className="text-sm text-navy-300">· {l.categoryKey} · {l.status} · {l.tier}{l.claimed ? " · claimed" : ""} · {l.neighbourhood ?? "—"}{l.flag ? ` (${l.flag})` : ""} · {l.source}</span>
              </summary>
              <form action={updateListingAction} className="mt-3 grid gap-2 sm:grid-cols-2">
                <input type="hidden" name="id" value={l.id} />
                <label className="text-sm">Name <input name="name" defaultValue={l.name} className={`${smallInput} w-full`} /></label>
                <label className="text-sm">Address <input name="address" defaultValue={l.address} className={`${smallInput} w-full`} /></label>
                <label className="text-sm">Category
                  <select name="categoryKey" defaultValue={l.categoryKey} className={`${smallInput} w-full`}>
                    {l.categoryKey === "other" && <option value="other">other (hidden until you pick one)</option>}
                    {city.categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="text-sm">Status
                  <select name="status" defaultValue={l.status} className={`${smallInput} w-full`}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="text-sm">Latitude <input name="lat" defaultValue={l.lat} className={`${smallInput} w-full`} /></label>
                <label className="text-sm">Longitude <input name="lng" defaultValue={l.lng} className={`${smallInput} w-full`} /></label>
                <label className="text-sm sm:col-span-2">Neighbourhood
                  <select name="neighbourhoodId" defaultValue="" className={`${smallInput} w-full`}>
                    <option value="">Keep ({l.neighbourhood ?? "none"})</option>
                    <option value="auto">Automatic from the pin</option>
                    {nbs.map((n) => <option key={n.id} value={n.id}>{n.name} (manual)</option>)}
                  </select>
                </label>
                <label className="text-sm sm:col-span-2">Give this listing to an owner (email, after you checked their claim)
                  <input name="ownerEmail" type="email" placeholder="owner@example.com" className={`${smallInput} w-full`} />
                </label>
                <div className="flex items-center gap-3 sm:col-span-2">
                  <button className={`${smallBtn} bg-yellow`}>Save</button>
                  <Link href={href(`/p/${l.slug}`)} className="text-sm underline" prefetch={false}>View page</Link>
                  {l.paidUntil && <span className="text-sm">Paid until {new Date(l.paidUntil).toISOString().slice(0, 10)}</span>}
                </div>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
