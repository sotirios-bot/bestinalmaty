/** Cache Components needs at least one param per dynamic route; this one always 404s. */
export const PLACEHOLDER = "__none__";

/**
 * Params for generateStaticParams. In the local preview (built-in database, no
 * DATABASE_URL) Next runs this in a second process, which must not open the
 * same database folder, so it returns only the placeholder; pages still render
 * on demand.
 */
export async function slugParams(load: () => Promise<{ slug: string }[]>): Promise<{ slug: string }[]> {
  const preview = !process.env.DATABASE_URL && process.env.NODE_ENV === "development" && process.env.PREVIEW_DB !== "off";
  const list = preview ? [] : (await load()).map((r) => ({ slug: r.slug }));
  return list.length ? list : [{ slug: PLACEHOLDER }];
}
