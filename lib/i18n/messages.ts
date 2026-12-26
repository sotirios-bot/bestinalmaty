import type { Locale } from "@/config/cities/schema";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import zh from "@/messages/zh.json";
import { typeset } from "./typeset";

export type Messages = typeof en;

/** Dotted paths to every string leaf, e.g. "home.title". */
type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];
export type MessageKey = Leaves<Messages>;
export type MessageVars = Record<string, string | number>;

/**
 * One catalogue per language, with the same keys as en.json (a test checks this).
 * Russian and Chinese are drafts until a native speaker reviews them (docs/OPEN_ITEMS.md).
 */
const catalogues: Partial<Record<Locale, Messages>> = { en, ru, zh };

export function getMessages(locale: Locale): Messages {
  return catalogues[locale] ?? en;
}

export function lookup(messages: Messages, key: string): string | undefined {
  let node: unknown = messages;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

export function format(template: string, vars?: MessageVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/** Looks up a message; `t.locale` is its language (for number and date formatting). */
export type Translator = ((key: MessageKey, vars?: MessageVars) => string) & { locale: Locale };

export function createTranslator(locale: Locale, baseVars: MessageVars = {}): Translator {
  const messages = getMessages(locale);
  const t = (key: MessageKey, vars?: MessageVars) => {
    const template = lookup(messages, key) ?? lookup(en, key);
    if (template === undefined) {
      if (process.env.NODE_ENV !== "production") throw new Error(`Missing message "${key}"`);
      return key;
    }
    return typeset(format(template, { ...baseVars, ...vars }));
  };
  return Object.assign(t, { locale });
}
