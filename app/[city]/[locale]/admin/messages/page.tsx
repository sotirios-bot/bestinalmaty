import { markMessageHandledAction } from "@/app/actions/admin";
import { AdminPage, fmtDate, smallBtn } from "@/components/admin/ui";
import { adminMessages } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function MessagesAdmin() {
  return (
    <AdminPage title="Messages">
      <List />
    </AdminPage>
  );
}

async function List() {
  const city = await getCity();
  const msgs = await adminMessages(city.slug);
  if (!msgs.length) return <p className="text-navy-300">No messages.</p>;
  return (
    <ul className="space-y-3">
      {msgs.map((m) => (
        <li key={m.id} className={`rounded-2xl border-2 border-navy/15 p-4 ${m.handledAt ? "bg-grey" : "bg-white"}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <strong>{m.name}{m.company ? ` · ${m.company}` : ""}</strong>
            <span className="text-sm text-navy-300">{m.kind} · {fmtDate(m.createdAt)}</span>
          </div>
          <a className="text-sm underline" href={`mailto:${m.email}`}>{m.email}</a>
          <p className="mt-2 whitespace-pre-wrap">{m.message}</p>
          {!m.handledAt && (
            <form action={markMessageHandledAction} className="mt-2">
              <input type="hidden" name="id" value={m.id} />
              <button className={smallBtn}>Mark handled</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
