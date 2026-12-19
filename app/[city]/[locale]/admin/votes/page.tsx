import { removeVotesAction, resolveFraudFlagAction } from "@/app/actions/admin";
import { AdminPage, fmtDate, smallBtn, smallInput, td, th } from "@/components/admin/ui";
import { adminVotes } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function VotesAdmin() {
  return (
    <AdminPage title="Votes & fraud">
      <Content />
    </AdminPage>
  );
}

async function Content() {
  const city = await getCity();
  const { flags, recent } = await adminVotes(city.slug);
  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-xl">Open fraud flags ({flags.length})</h2>
        <ul className="mt-3 space-y-3">
          {flags.map((f) => (
            <li key={f.id} className="rounded-2xl border-2 border-navy/15 bg-white p-4">
              <strong>{f.name ?? f.targetId}</strong> · {f.kind} · <span className="text-sm text-navy-300">{fmtDate(f.createdAt)}</span>
              <pre className="mt-1 overflow-auto rounded-lg bg-grey p-2 text-xs">{JSON.stringify(f.details)}</pre>
              <div className="mt-2 flex flex-wrap gap-2">
                <form action={removeVotesAction} className="flex gap-2">
                  <input type="hidden" name="targetType" value={f.targetType} />
                  <input type="hidden" name="targetId" value={f.targetId} />
                  <input type="hidden" name="sinceHours" value="24" />
                  <input type="hidden" name="reason" value={`fraud:${f.kind}`} />
                  <button className={smallBtn}>Remove its last-24 h votes</button>
                </form>
                <form action={resolveFraudFlagAction} className="flex gap-2">
                  <input type="hidden" name="id" value={f.id} />
                  <button name="status" value="actioned" className={`${smallBtn} bg-yellow`}>Mark actioned</button>
                  <button name="status" value="dismissed" className={smallBtn}>Dismiss</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-xl">Most-voted in the last 24 h</h2>
        <table className="mt-3 w-full rounded-2xl bg-white">
          <thead><tr><th className={th}>Target</th><th className={th}>Type</th><th className={th}>Up</th><th className={th}>Down</th></tr></thead>
          <tbody>
            {recent.map((r) => (
              <tr key={r.targetId} className="border-t border-navy/10"><td className={td}>{r.name}</td><td className={td}>{r.targetType}</td><td className={td}>{r.up}</td><td className={td}>{r.down}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2 className="text-xl">Remove votes by voter</h2>
        <form action={removeVotesAction} className="mt-3 flex flex-wrap items-center gap-2">
          <input type="email" name="voterEmail" required placeholder="Voter email" className={smallInput} />
          <input name="sinceHours" placeholder="Only last N hours (blank = all)" className={smallInput} />
          <input name="reason" placeholder="Reason" className={smallInput} />
          <label className="text-sm"><input type="checkbox" name="ban" /> Also ban</label>
          <button className={smallBtn}>Remove</button>
        </form>
      </section>
    </div>
  );
}
