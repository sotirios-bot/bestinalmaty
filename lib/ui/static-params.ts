/** Cache Components needs at least one param per dynamic route; this one always 404s. */
export const PLACEHOLDER = "__none__";

export function orPlaceholder<T extends Record<string, string>>(list: T[], key: keyof T): T[] {
  return list.length ? list : [{ [key]: PLACEHOLDER } as T];
}
