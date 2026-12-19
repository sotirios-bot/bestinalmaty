import { tagVideoAction, untagVideoAction, updateVideoAction } from "@/app/actions/admin";
import { AdminPage, fmtDate, smallBtn, smallInput } from "@/components/admin/ui";
import { SyncVideosButton } from "@/components/admin/SyncVideosButton";
import { adminVideos } from "@/lib/admin/queries";
import { getCity } from "@/lib/city/server";

export default function VideosAdmin() {
  return (
    <AdminPage title="Videos">
      <p className="mb-4 text-sm text-navy-300">Synced from YouTube every 6 hours. Shorts (≤ the city&apos;s Shorts limit) are excluded unless marked &quot;not a Short&quot;.</p>
      <div className="mb-6"><SyncVideosButton /></div>
      <List />
    </AdminPage>
  );
}

async function List() {
  const city = await getCity();
  const vids = await adminVideos(city.slug);
  if (!vids.length) return <p className="text-navy-300">No videos yet. Set YOUTUBE_API_KEY in .env.local, restart, then press “Sync videos now”.</p>;
  return (
    <ul className="space-y-3">
      {vids.map((v) => (
        <li key={v.id} className="rounded-2xl border-2 border-navy/15 bg-white p-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <a className="font-bold underline" href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noopener noreferrer">{v.title}</a>
            <span className="text-sm text-navy-300">{fmtDate(v.publishedAt)} · {Math.round(v.durationS / 60)} min{v.isShort ? " · detected as Short" : ""}</span>
          </div>
          <form action={updateVideoAction} className="mt-2 flex flex-wrap items-center gap-4 text-sm">
            <input type="hidden" name="id" value={v.id} />
            <label><input type="checkbox" name="hidden" defaultChecked={v.hidden} /> Hidden</label>
            <label><input type="checkbox" name="notShort" defaultChecked={v.notShort} /> Not a Short</label>
            <button className={smallBtn}>Save</button>
          </form>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {v.tags.map((t) => (
              <li key={t.id} className="flex items-center gap-1 rounded-full bg-grey px-3 py-1">
                {t.listing ?? t.neighbourhood}{t.startS != null ? ` @ ${Math.floor(t.startS / 60)}:${String(t.startS % 60).padStart(2, "0")}` : ""}
                <form action={untagVideoAction}><input type="hidden" name="tagId" value={t.id} /><button aria-label="Remove tag" className="font-bold">×</button></form>
              </li>
            ))}
          </ul>
          <form action={tagVideoAction} className="mt-2 flex flex-wrap gap-2 text-sm">
            <input type="hidden" name="videoId" value={v.id} />
            <input name="listingSlug" placeholder="Listing slug" className={smallInput} />
            <input name="neighbourhoodSlug" placeholder="…or neighbourhood slug" className={smallInput} />
            <input name="start" placeholder="Start (m:ss)" className={`${smallInput} w-28`} />
            <button className={smallBtn}>Add tag</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
