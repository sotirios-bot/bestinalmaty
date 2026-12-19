import { AdminPage, fmtDate, td, th } from "@/components/admin/ui";
import { adminPayments } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function PaymentsAdmin() {
  return (
    <AdminPage title="Payments">
      <Content />
    </AdminPage>
  );
}

async function Content() {
  const city = await getCity();
  const { list, events } = await adminPayments(city.slug);
  return (
    <div className="space-y-10">
      <section className="overflow-x-auto">
        <h2 className="text-xl">Orders</h2>
        <table className="mt-3 w-full rounded-2xl bg-white">
          <thead><tr><th className={th}>Listing</th><th className={th}>Order</th><th className={th}>KZT</th><th className={th}>Status</th><th className={th}>Period end</th><th className={th}>Created</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t border-navy/10"><td className={td}>{p.name}</td><td className={td}>{p.orderId}</td><td className={td}>{p.amount?.toLocaleString("en")}</td><td className={td}>{p.status}</td><td className={td}>{fmtDate(p.periodEnd)}</td><td className={td}>{fmtDate(p.createdAt)}</td></tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="mt-2 text-navy-300">No payments yet.</p>}
      </section>
      <section className="overflow-x-auto">
        <h2 className="text-xl">Latest PayPro notifications</h2>
        <table className="mt-3 w-full rounded-2xl bg-white">
          <thead><tr><th className={th}>Type</th><th className={th}>Signature</th><th className={th}>Processed</th><th className={th}>Error</th><th className={th}>Received</th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-navy/10"><td className={td}>{e.ipnType}</td><td className={td}>{e.signatureOk ? "ok" : "BAD"}</td><td className={td}>{fmtDate(e.processedAt)}</td><td className={td}>{e.error ?? ""}</td><td className={td}>{fmtDate(e.createdAt)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
