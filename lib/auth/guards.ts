import "server-only";
import { getSession, type Session } from "./session";
import { isAdminEmail } from "./people";

/** A signed-in person with a confirmed email, or null. */
export async function ownerSession(): Promise<Session | null> {
  const s = await getSession();
  return s && s.person.emailVerifiedAt ? s : null;
}

/** Admin = signed in by email link with an address on the ADMIN_EMAILS allowlist. */
export async function adminSession(): Promise<Session | null> {
  const s = await ownerSession();
  return s && isAdminEmail(s.person.email) ? s : null;
}
