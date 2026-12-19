import { publicPath } from "./routing";
import { getCity, getLocale } from "./server";

/** Returns a function that turns an app path into the public URL for the current locale. */
export async function getHref(): Promise<(path: string) => string> {
  const [city, locale] = await Promise.all([getCity(), getLocale()]);
  return (path) => publicPath(city, locale, path);
}
