export interface EmailMessage {
  to: string;
  subject: string;
  /** Plain-text body is always required (accessibility, spam scores). */
  text: string;
  html?: string;
  replyTo?: string;
  /** Free-form tag for provider analytics, e.g. "signin-code". */
  tag?: string;
}

export interface EmailSendResult {
  id: string;
  provider: string;
}

/**
 * Transactional email (sign-in codes, receipts, claim codes, contact form).
 * The provider is TBD (docs/OPEN_ITEMS.md); add an implementation in
 * lib/email/providers/ and register it in lib/email/index.ts.
 */
export interface EmailProvider {
  readonly name: string;
  send(message: EmailMessage): Promise<EmailSendResult>;
}
