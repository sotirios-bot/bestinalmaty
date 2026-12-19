import "server-only";
import type { CityConfig } from "@/config/cities/schema";

/**
 * IndexNow: tells Bing, Yandex and others a URL changed. The key file is
 * served at /<INDEXNOW_KEY>.txt (see app/api/indexnow-key). Production only.
 */
export async function pingIndexNow(city: CityConfig, paths: string[]) {
  const key = process.env.INDEXNOW_KEY;
  if (!key || process.env.VERCEL_ENV !== "production" || !paths.length) return;
  const host = city.domain;
  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: paths.map((p) => `https://${host}${p}`) }),
    });
  } catch (err) {
    console.error("[indexnow]", err);
  }
}
