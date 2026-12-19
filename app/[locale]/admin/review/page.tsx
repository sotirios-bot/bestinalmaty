import Link from "next/link";
import { reviewListingAction, reviewRevisionAction } from "@/app/actions/admin";
import { AdminPage, fmtDate, smallBtn, smallInput } from "@/components/admin/ui";
import { reviewQueue } from "@/lib/admin/queries";
import { getHref } from "@/lib/city/links";
import { getCity } from "@/lib/city/server";

export default function ReviewPage() {
  return (
    <AdminPage title="Review queue">
      <Queue />
    </AdminPage>
  );
}

function Decide({ action, id }: { action: (f: FormData) => Promise<void>; id: string }) {
  return (
    <form action={action} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input name="reason" placeholder="Reason (sent to the owner when rejecting)" className={`${smallInput} min-w-64 flex-1`} />
      <button name="decision" value="approve" className={`${smallBtn} bg-yellow`}>Approve</button>
      <button name="decision" value="reject" className={smallBtn}>Reject</button>
    </form>
  );
}

async function Queue() {
  const [city, href] = await Promise.all([getCity(), getHref()]);
  const { pending, revisions } = await reviewQueue(city.slug);
  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-xl">New listings ({pending.length})</h2>
        {pending.length === 0 && <p className="mt-2 text-navy-300">Nothing waiting.</p>}
        <ul className="mt-3 space-y-4">
          {pending.map((l) => (
            <li key={l.id} className="rounded-2xl border-2 border-navy/15 bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <strong className="text-lg">{l.name}</strong>
                <span className="text-sm text-navy-300">{l.categoryKey} · {fmtDate(l.createdAt)}</span>
              </div>
              <p className="text-sm">{l.address} · {l.neighbourhood ?? "no neighbourhood"}{l.flag ? ` (${l.flag})` : ""}</p>
              <p className="text-sm">
                {l.phone ?? "no phone"} · {l.website ? <a className="underline" href={l.website} rel="noopener noreferrer nofollow" target="_blank">{l.website}</a> : "no website"} ·{" "}
                <a className="underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}`}>pin {l.lat.toFixed(5)}, {l.lng.toFixed(5)}</a>
              </p>
              {Object.values((l.shortDescription ?? {}) as Record<string, string>)[0] && <p className="mt-1 text-sm italic">{Object.values(l.shortDescription as Record<string, string>)[0]}</p>}
              {(l.whatsapp || l.starRating || Object.values((l.bestFor ?? {}) as Record<string, string>)[0]) && (
                <p className="mt-1 text-sm">
                  {[l.whatsapp && `WhatsApp ${l.whatsapp}`, l.starRating && `${l.starRating}★`, Object.values((l.bestFor ?? {}) as Record<string, string>)[0] && `Best for: ${Object.values(l.bestFor as Record<string, string>)[0]}`].filter(Boolean).join(" · ")}
                </p>
              )}
              {l.requestedCategory && (
                <p className="mt-2 rounded-lg bg-yellow/40 p-2 text-sm">
                  Owner chose <strong>Other: “{l.requestedCategory}”</strong>. Pick a real category in <Link className="underline" href={href("/admin/listings")}>Listings</Link> before approving, or it stays hidden.
                </p>
              )}
              {l.duplicates.length > 0 && (
                <p className="mt-2 rounded-lg bg-yellow/40 p-2 text-sm">
                  Possible duplicates:{" "}
                  {l.duplicates.map((d, i) => (
                    <span key={d.slug}>{i > 0 && ", "}<Link className="underline" href={href(`/p/${d.slug}`)}>{d.name}</Link> ({d.d} m)</span>
                  ))}
                </p>
              )}
              <Decide action={reviewListingAction} id={l.id} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl">Owner edits ({revisions.length})</h2>
        {revisions.length === 0 && <p className="mt-2 text-navy-300">Nothing waiting.</p>}
        <ul className="mt-3 space-y-4">
          {revisions.map((r) => (
            <li key={r.id} className="rounded-2xl border-2 border-navy/15 bg-white p-4">
              <strong><Link className="underline" href={href(`/p/${r.slug}`)}>{r.name}</Link></strong> <span className="text-sm text-navy-300">{fmtDate(r.createdAt)}</span>
              <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-grey p-2 text-xs">{JSON.stringify(r.changes, null, 2)}</pre>
              <Decide action={reviewRevisionAction} id={r.id} />
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-navy-300">
        Claims arrive in <Link className="underline" href={href("/admin/messages")}>Messages</Link>. Check the person, then set the owner email on the listing in{" "}
        <Link className="underline" href={href("/admin/listings")}>Listings</Link>.
      </p>
    </div>
  );
}
