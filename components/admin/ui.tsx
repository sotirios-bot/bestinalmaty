import { Suspense } from "react";
import { PageLoading } from "@/components/ui/PageLoading";
import { AdminGate } from "./AdminGate";

export const th = "px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-navy-300";
export const td = "px-3 py-2 align-top text-sm";
export const smallBtn = "rounded-full border-2 border-navy px-3 py-1 text-xs font-bold hover:bg-yellow";
export const smallInput = "rounded-lg border-2 border-navy/25 px-2 py-1 text-sm";

/** Every admin page: Suspense (it reads cookies) + the admin gate. */
export function AdminPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <AdminGate>
        <h1 className="text-3xl">{title}</h1>
        <div className="mt-6">{children}</div>
      </AdminGate>
    </Suspense>
  );
}

export const fmtDate = (d: Date | string | null) => (d ? new Date(d).toISOString().slice(0, 16).replace("T", " ") : "—");
