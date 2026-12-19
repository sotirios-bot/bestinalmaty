/**
 * LOCAL PREVIEW ONLY. Fills a local database with obviously fictional demo
 * content ("Demo Café 3", grid-square "Demo area B2") so every page can be
 * clicked through before real boundaries and seed data exist. No votes, no
 * prices, no reviews are created.
 *
 *   pnpm seed:demo            add demo content
 *   pnpm seed:demo --remove   delete it again
 *
 * Refused unless DATABASE_URL points at localhost and VERCEL_ENV is unset.
 */
import postgres from "postgres";
import { requireCity } from "@/config/cities";
import { seedDemo, type Tag } from "./demo-content";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const host = new URL(url).hostname;
  if (process.env.VERCEL_ENV || !["localhost", "127.0.0.1", "::1"].includes(host)) {
    console.error(`Refusing: the demo seed only runs against a local database (host is "${host}").`);
    process.exit(1);
  }
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const msg = await seedDemo(sql as unknown as Tag, (v) => sql.json(v as never), requireCity(process.env.DEFAULT_CITY ?? "almaty"), process.argv.includes("--remove"));
    console.log(msg);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

