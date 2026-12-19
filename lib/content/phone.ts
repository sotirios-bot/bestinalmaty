/**
 * Kazakhstan phone numbers. Accepts "+7 701 234 56 78", "8 (727) 123-45-67",
 * "7012345678" and similar; returns E.164 (+7XXXXXXXXXX) or null.
 * KZ numbers start with 6 or 7 after the country code (Russia uses 3/4/8/9).
 */
export function normaliseKzPhone(input: string | null | undefined): string | null {
  if (!input) return null;
  let digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  if (!/^[67]/.test(digits)) return null;
  return `+7${digits}`;
}

/** "+77012345678" → "+7 701 234 5678" */
export function formatKzPhone(e164: string): string {
  const m = e164.match(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+7 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : e164;
}

/** WhatsApp click-to-chat URL for a KZ number. */
export function whatsappUrl(e164: string): string {
  return `https://wa.me/${e164.replace(/\D/g, "")}`;
}
