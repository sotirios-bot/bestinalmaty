import { reassignNeighbourhoodsAction, saveNeighbourhoodAction } from "@/app/actions/admin";
import { AdminPage, smallBtn, smallInput } from "@/components/admin/ui";
import { adminNeighbourhoods } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function NeighbourhoodsAdmin() {
  return (
    <AdminPage title="Neighbourhoods">
      <form action={reassignNeighbourhoodsAction} className="mb-6">
        <button className={`${smallBtn} bg-yellow`}>Reassign every listing from its pin</button>
        <span className="ml-2 text-sm text-navy-300">Run after importing new boundaries. Manual assignments are kept.</span>
      </form>
      <List />
    </AdminPage>
  );
}

async function List() {
  const city = await getCity();
  const nbs = await adminNeighbourhoods(city.slug);
  if (!nbs.length) return <p className="text-navy-300">No boundaries imported yet. Run <code>pnpm boundaries:fetch</code> then <code>pnpm boundaries:import</code>.</p>;
  return (
    <ul className="space-y-3">
      {nbs.map((n) => (
        <li key={n.id}>
          <details className="rounded-2xl border-2 border-navy/15 bg-white p-3">
            <summary className="cursor-pointer">
              <strong>{n.name}</strong> <span className="text-sm text-navy-300">· {n.district ?? "no district"} · {n.count} listings · {n.areaKm2} km² · {n.geomSource}</span>
            </summary>
            <form action={saveNeighbourhoodAction} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="id" value={n.id} />
              <input name="name" defaultValue={n.name} className={smallInput} />
              <textarea name="intro" defaultValue={n.intro ?? ""} rows={4} placeholder="Intro (facts only)" className={smallInput} />
              <button className={`${smallBtn} self-start`}>Save</button>
            </form>
          </details>
        </li>
      ))}
    </ul>
  );
}
