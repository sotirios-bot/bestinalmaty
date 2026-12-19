import type { CityConfig } from "@/config/cities/schema";

const TBD = (label: string) => `[${label}: to be confirmed]`;

export function legalVariables(city: CityConfig): Record<string, string> {
  return {
    brandName: city.brandName,
    city: city.name,
    domain: city.domain,
    entityName: city.legalEntity.name,
    entityAddress: city.legalEntity.address,
    contactEmail: city.contactEmail ?? TBD("contact email"),
    priceText: city.paidPriceKZT ? `${city.paidPriceKZT.toLocaleString("en-US")} KZT per year` : TBD("price"),
    refundPolicy: TBD("refund policy, set by the owner"),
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
