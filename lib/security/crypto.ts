import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Keyed hash for values we must compare but never store in clear (IPs, codes). */
export function hmac(value: string, secret = requireSecret("SESSION_SECRET")): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Uniform 6-digit code (000000–999999). */
export function sixDigitCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/**
 * Secrets are required in production. Outside production a fixed development
 * value is used so `pnpm dev` works without configuration.
 */
export function requireSecret(name: string): string {
  const value = process.env[name];
  if (value) return value;
  if (process.env.VERCEL_ENV === "production") throw new Error(`${name} is not set`);
  return `dev-only-${name}`;
}

/** Salted hash of an IP address, for rate limits and fraud checks. */
export function ipHash(ip: string | null | undefined): string | null {
  if (!ip) return null;
  return hmac(ip, requireSecret("IP_HASH_SALT")).slice(0, 32);
}

/** AES-256-GCM, key derived from an env secret. Used for TOTP secrets. */
export function encrypt(plain: string, secretName = "TOTP_ENCRYPTION_KEY"): string {
  const key = createHash("sha256").update(requireSecret(secretName)).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function decrypt(payload: string, secretName = "TOTP_ENCRYPTION_KEY"): string {
  const [iv, tag, data] = payload.split(".").map((p) => Buffer.from(p, "base64url"));
  const key = createHash("sha256").update(requireSecret(secretName)).digest();
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}
