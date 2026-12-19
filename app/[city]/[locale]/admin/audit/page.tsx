import { AdminPage, fmtDate, td, th } from "@/components/admin/ui";
import { adminAudit } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function AuditAdmin() {
  return (
    <AdminPage title="Audit log">
      <List />
    </AdminPage>
  );
}

async function List() {
  const city = await getCity();
  const entries = await adminAudit(city.slug);
  return (
    <div className="overflow-x-auto">
      <table className="w-full rounded-2xl bg-white">
        <thead><tr><th className={th}>When</th><th className={th}>Action</th><th className={th}>Entity</th><th className={th}>Actor</th><th className={th}>Details</th></tr></thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-t border-navy/10">
              <td className={td}>{fmtDate(e.createdAt)}</td>
              <td className={td}>{e.action}</td>
              <td className={td}>{e.entityType} <code className="text-xs">{e.entityId?.slice(0, 8)}</code></td>
              <td className={td}><code className="text-xs">{e.actorId?.slice(0, 8) ?? "system"}</code></td>
              <td className={td}><code className="block max-w-md truncate text-xs">{e.after ? JSON.stringify(e.after) : ""}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!entries.length && <p className="mt-2 text-navy-300">Empty.</p>}
    </div>
  );
}
