import "server-only";

let domains: Set<string> | undefined;

/** True for throwaway email domains (and their subdomains). */
export function isDisposableEmail(email: string): boolean {
  domains ??= new Set<string>(
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("disposable-email-domains") as string[],
  );
  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) return true;
  const parts = domain.split(".");
  for (let i = 0; i < parts.length - 1; i++) {
    if (domains.has(parts.slice(i).join("."))) return true;
  }
  return false;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}
