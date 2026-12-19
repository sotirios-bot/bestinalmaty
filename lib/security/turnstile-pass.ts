import "server-only";
import { cookies } from "next/headers";
import { hmac, safeEqual } from "./crypto";
import { verifyTurnstile } from "./turnstile";

/**
 * A passed Turnstile challenge is remembered for 30 minutes per session in a
 * signed cookie, so voters aren't challenged on every click.
 */
const COOKIE = "bia_ts";
const TTL_MS = 30 * 60_000;

export async function hasTurnstilePass(sessionId: string): Promise<boolean> {
  if (!process.env.TURNSTILE_SECRET_KEY) return process.env.VERCEL_ENV !== "production";
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, hmac(`${sessionId}:${exp}`));
}

export async function grantTurnstilePass(sessionId: string, token: string | null | undefined, ip: string | null): Promise<boolean> {
  if (!(await verifyTurnstile(token, ip))) return false;
  const exp = String(Date.now() + TTL_MS);
  (await cookies()).set(COOKIE, `${exp}.${hmac(`${sessionId}:${exp}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_MS / 1000,
  });
  return true;
}
