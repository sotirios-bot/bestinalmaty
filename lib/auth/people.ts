import "server-only";
import { eq, sql } from "drizzle-orm";
import { getPiiDb } from "@/db/client";
import { people, type Role } from "@/db/schema/pii";

export type Person = typeof people.$inferSelect;

export async function findPersonByEmail(email: string): Promise<Person | undefined> {
  const [row] = await getPiiDb().select().from(people).where(eq(people.email, email.trim().toLowerCase())).limit(1);
  return row;
}

export async function getPerson(id: string): Promise<Person | undefined> {
  const [row] = await getPiiDb().select().from(people).where(eq(people.id, id)).limit(1);
  return row;
}

/** Creates the person if needed and makes sure they hold `role`. */
export async function ensurePerson(email: string, role: Role, extra: { ipHash?: string | null; name?: string | null } = {}): Promise<Person> {
  const normalised = email.trim().toLowerCase();
  const db = getPiiDb();
  const [row] = await db
    .insert(people)
    .values({ email: normalised, roles: [role], createdIpHash: extra.ipHash ?? null, name: extra.name ?? null })
    .onConflictDoUpdate({
      target: people.email,
      set: {
        roles: sql`CASE WHEN ${role} = ANY(${people.roles}) THEN ${people.roles} ELSE array_append(${people.roles}, ${role}) END`,
        name: sql`COALESCE(${people.name}, excluded.name)`,
      },
    })
    .returning();
  return row;
}

export function hasRole(person: Pick<Person, "roles"> | null | undefined, role: Role): boolean {
  return !!person?.roles.includes(role);
}

/** Admins are people with the admin role whose email is on the ADMIN_EMAILS allowlist. */
export function isAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
