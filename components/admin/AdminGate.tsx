import { adminSession } from "@/lib/auth/guards";
import { AdminSignIn } from "./AdminSignIn";

/** Renders children only for a fully signed-in admin (allowlist + email code + TOTP). */
export async function AdminGate({ children }: { children: React.ReactNode }) {
  const s = await adminSession();
  return s ? <>{children}</> : <div className="px-4 py-14"><AdminSignIn /></div>;
}
