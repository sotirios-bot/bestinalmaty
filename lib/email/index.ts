import { ConsoleEmailProvider } from "./providers/console";
import type { EmailProvider } from "./types";

export type { EmailMessage, EmailProvider, EmailSendResult } from "./types";

/**
 * Picks the provider from EMAIL_PROVIDER. Only "console" exists until the
 * owner chooses a provider. Production refuses to fall back to console so
 * sign-in codes are never silently dropped.
 */
export function createEmailProvider(env: NodeJS.ProcessEnv = process.env): EmailProvider {
  const name = (env.EMAIL_PROVIDER ?? "console").toLowerCase();
  switch (name) {
    case "console":
      if (env.VERCEL_ENV === "production") {
        throw new Error("EMAIL_PROVIDER=console is not allowed in production");
      }
      return new ConsoleEmailProvider();
    default:
      throw new Error(`Unknown EMAIL_PROVIDER "${name}"`);
  }
}

let cached: EmailProvider | undefined;
export function getEmailProvider(): EmailProvider {
  return (cached ??= createEmailProvider());
}
