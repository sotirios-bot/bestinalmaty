import "server-only";
import { getDb } from "@/db/client";
import { auditLog } from "@/db/schema/public";

export async function audit(entry: { cityId?: string | null; actorId: string | null; action: string; entityType: string; entityId?: string | null; before?: unknown; after?: unknown }) {
  await getDb().insert(auditLog).values({ ...entry, before: entry.before ?? null, after: entry.after ?? null });
}
