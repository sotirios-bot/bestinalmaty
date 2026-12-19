import Link from "next/link";
import { AdminPage } from "@/components/admin/ui";
import { adminCounts } from "@/lib/admin/queries";
import { getHref } from "@/lib/city/links";
import { getCity } from "@/lib/city/server";

export default function AdminHome() {
  return (
    <AdminPage title="Overview">
      <Counts />
    </AdminPage>
  );
}

async function Counts() {
  const [city, href] = await Promise.all([getCity(), getHref()]);
  const c = await adminCounts(city.slug);
  const tiles: [string, number, string][] = [
    ["Listings waiting for review", c.pendingListings, "/admin/review"],
    ["Owner edits waiting", c.pendingRevisions, "/admin/review"],
    ["Claims waiting", c.pendingClaims, "/admin/review"],
    ["Open fraud flags", c.openFlags, "/admin/votes"],
    ["Listings without a confident neighbourhood", c.flaggedNeighbourhoods, "/admin/listings?filter=flagged"],
    ["Seed runs to approve", c.seedRuns, "/admin/seed"],
    ["Unread messages", c.unreadMessages, "/admin/messages"],
    ["Public listings", c.publicListings, "/admin/listings"],
    ["Votes in the last 24 h", c.votes24h, "/admin/votes"],
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tiles.map(([label, n, path]) => (
        <li key={label}>
          <Link href={href(path)} className={`block rounded-[var(--radius-card)] border-2 border-navy p-5 hover:-translate-y-0.5 ${n ? "bg-yellow" : "bg-white"}`} prefetch={false}>
            <span className="block text-4xl font-extrabold tabular-nums">{n ?? 0}</span>
            <span className="font-semibold">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
