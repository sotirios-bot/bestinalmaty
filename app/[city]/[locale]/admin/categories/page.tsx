import { savePageIntroAction, toggleCategoryAction } from "@/app/actions/admin";
import { AdminPage, smallBtn, smallInput } from "@/components/admin/ui";
import { adminCategories } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function CategoriesAdmin() {
  return (
    <AdminPage title="Categories">
      <p className="mb-4 text-sm text-navy-300">Categories come from the city config; here you switch them on or off and write the intro shown on each category page.</p>
      <List />
    </AdminPage>
  );
}

async function List() {
  const city = await getCity();
  const cats = await adminCategories(city.slug);
  return (
    <ul className="space-y-3">
      {cats.map((c) => (
        <li key={c.id} className="rounded-2xl border-2 border-navy/15 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <strong>{c.key}</strong>
            <span className="text-sm">{c.count} public listings</span>
            <form action={toggleCategoryAction}>
              <input type="hidden" name="categoryId" value={c.id} />
              <input type="hidden" name="enabled" value={c.enabled ? "0" : "1"} />
              <button className={`${smallBtn} ${c.enabled ? "bg-yellow" : ""}`}>{c.enabled ? "Enabled — turn off" : "Disabled — turn on"}</button>
            </form>
          </div>
          <form action={savePageIntroAction} className="mt-3 flex flex-col gap-2">
            <input type="hidden" name="categoryId" value={c.id} />
            <textarea name="intro" defaultValue={c.intro ?? ""} rows={3} placeholder="Intro paragraph (facts only)" className={smallInput} />
            <button className={`${smallBtn} self-start`}>Save intro</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
