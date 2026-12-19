import type { EmailMessage, EmailProvider, EmailSendResult } from "../types";

/** Development / preview provider: logs instead of sending. Never use in production. */
export class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";
  readonly sent: EmailMessage[] = [];

  async send(message: EmailMessage): Promise<EmailSendResult> {
    this.sent.push(message);
    console.info(`[email:console] to=${redact(message.to)} subject="${message.subject}" tag=${message.tag ?? "-"}\n${message.text}`);
    return { id: `console-${this.sent.length}`, provider: this.name };
  }
}

/** Logs show "a***@example.com" rather than the full address. */
export function redact(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user.slice(0, 1)}***@${domain}`;
}
