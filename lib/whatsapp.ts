/**
 * Links that open a WhatsApp chat with us, optionally with a message ready to
 * send. Null while our number is TBD (config `whatsapp`).
 */
export function whatsappUrl(number: string | null, text?: string): string | null {
  if (!number) return null;
  return text ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : `https://wa.me/${number}`;
}

/** "+7 701 234 56 78" style, for showing a Kazakh number; other numbers get a plus sign. */
export function formatPhone(number: string): string {
  const m = /^7(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(number);
  return m ? `+7 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : `+${number}`;
}
