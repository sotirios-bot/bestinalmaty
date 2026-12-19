import { decideSeedRunAction, excludeSeedCandidateAction } from "@/app/actions/admin";
import { AdminPage, fmtDate, smallBtn, td, th } from "@/components/admin/ui";
import { adminSeedRuns } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function SeedAdmin() {
  return (
    <AdminPage title="Seed import">
      <p className="mb-4 text-sm text-navy-300">
        Runs come from <code>pnpm seed:dry-run</code>. Only candidates that both Google Places and 2GIS confirm (name match ≥ 0.85, pins ≤ 75 m, operational) are imported. Nothing goes live until you approve the run.
      </p>
      <Runs />
    </AdminPage>
  );
}

async function Runs() {
  const city = await getCity();
  const runs = await adminSeedRuns(city.slug);
  if (!runs.length) return <p className="text-navy-300">No runs yet.</p>;
  return (
    <ul className="space-y-6">
      {runs.map((r) => {
        const accepted = r.candidates.filter((c) => c.decision === "import");
        return (
          <li key={r.id} className="rounded-2xl border-2 border-navy/15 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{fmtDate(r.createdAt)} · {r.status}</strong>
              <span className="text-sm">{r.categories.join(", ")} · {JSON.stringify(r.stats)}</span>
            </div>
            {r.error && <p className="text-sm text-red-700">{r.error}</p>}
            {r.status === "dry_run" && (
              <form action={decideSeedRunAction} className="mt-2 flex gap-2">
                <input type="hidden" name="id" value={r.id} />
                <button name="decision" value="approve" className={`${smallBtn} bg-yellow`}>Approve and import {accepted.filter((c) => !c.excluded).length} places</button>
                <button name="decision" value="discard" className={smallBtn}>Discard run</button>
              </form>
            )}
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold">{r.candidates.length} candidates</summary>
              <div className="overflow-x-auto">
                <table className="mt-2 w-full">
                  <thead><tr><th className={th}>Name</th><th className={th}>Category</th><th className={th}>Decision</th><th className={th}>Similarity</th><th className={th}>Distance</th><th className={th}></th></tr></thead>
                  <tbody>
                    {r.candidates.map((c) => (
                      <tr key={c.id} className={`border-t border-navy/10 ${c.excluded ? "opacity-50" : ""}`}>
                        <td className={td}>{c.name}<br /><span className="text-xs text-navy-300">{c.address}</span></td>
                        <td className={td}>{c.categoryKey}</td>
                        <td className={td}>{c.decision}<br /><span className="text-xs">{c.reason}</span></td>
                        <td className={td}>{c.nameSimilarity?.toFixed(2) ?? "—"}</td>
                        <td className={td}>{c.distanceM != null ? `${Math.round(c.distanceM)} m` : "—"}</td>
                        <td className={td}>
                          {r.status === "dry_run" && c.decision === "import" && (
                            <form action={excludeSeedCandidateAction}>
                              <input type="hidden" name="id" value={c.id} />
                              <input type="hidden" name="excluded" value={c.excluded ? "0" : "1"} />
                              <button className={smallBtn}>{c.excluded ? "Include" : "Exclude"}</button>
                            </form>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
