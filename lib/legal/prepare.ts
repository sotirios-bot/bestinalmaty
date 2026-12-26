import type { CityConfig } from "@/config/cities/schema";
import { typeset } from "@/lib/i18n/typeset";

export function legalVariables(city: CityConfig): Record<string, string> {
  return {
    brandName: city.brandName,
    city: city.name,
    domain: city.domain,
    entityName: city.legalEntity.name,
    entityRegistration: city.legalEntity.registration,
    // "#14-04" does not break at the hyphen.
    entityAddress: typeset(city.legalEntity.address),
    entityEmail: city.legalEntity.email,
  };
}

export function fillTemplate(source: string, vars: Record<string, string>): string {
  return source.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    if (!(key in vars)) throw new Error(`Unknown legal placeholder {{${key}}}`);
    return vars[key];
  });
}

/**
 * Turns a legal markdown source into { title, markdown body } for a city.
 * Lawyer notes ("*Lawyer: ...*") are part of the draft; once the owner marks
 * the texts approved (legalDraft: false), any note left behind is an error.
 */
export function prepareLegal(source: string, city: CityConfig, label: string) {
  const filled = fillTemplate(source.replace(/<!--[\s\S]*?-->/g, ""), legalVariables(city));
  const title = filled.match(/^#\s+(.+)$/m)?.[1] ?? label;
  const body = filled.replace(/^#\s+.+$/m, "");
  if (!city.legalDraft && /\*Lawyer:/.test(body)) {
    throw new Error(`${label} still contains lawyer notes but legalDraft is false`);
  }
  return { title, body };
}
