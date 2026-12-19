import "server-only";
import { getSession, type Session } from "./session";
import { isAdminEmail } from "./people";

/** A signed-in person (any role), or null. */
export async function ownerSession(): Promise<Session | null> {
  const s = await getSession();
  return s && s.person.emailVerifiedAt ? s : null;
}

/**
 * Admin = admin role + email on the ADMIN_EMAILS allowlist + TOTP passed in
 * this session. All three, every time.
 */
export async function adminSession(): Promise<Session | null> {
  const s = await getSession();
  if (!s || !s.person.roles.includes("admin") || !isAdminEmail(s.person.email) || !s.secondFactorAt) return null;
  return s;
}
