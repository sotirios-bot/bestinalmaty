/**
 * Creates a city config from the template and registers it.
 *
 *   pnpm new-city --slug astana --name Astana --domain bestinastana.com \
 *     --center 71.4304,51.1282 --bounds 71.2,51.0,71.7,51.3 [--timezone Asia/Almaty]
 *
 * Then follow docs/NEW_CITY.md.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { registerCity, renderCityConfig } from "./lib/new-city";

const { values } = parseArgs({
  options: {
    slug: { type: "string" },
    name: { type: "string" },
    domain: { type: "string" },
    center: { type: "string" },
    bounds: { type: "string" },
    timezone: { type: "string", default: "Asia/Almaty" },
  },
});

const nums = (s: string | undefined, n: number, label: string) => {
  const parts = (s ?? "").split(",").map(Number);
  if (parts.length !== n || parts.some((p) => !Number.isFinite(p))) {
    console.error(`--${label} needs ${n} comma-separated numbers`);
    process.exit(1);
  }
  return parts;
};

if (!values.slug || !values.name || !values.domain) {
  console.error("Required: --slug, --name, --domain, --center lng,lat, --bounds w,s,e,n");
  process.exit(1);
}

const root = process.cwd();
const dir = path.join(root, "config/cities");
const target = path.join(dir, `${values.slug}.ts`);
if (existsSync(target)) {
  console.error(`${target} already exists`);
  process.exit(1);
}

const config = renderCityConfig(readFileSync(path.join(dir, "_template.ts.tpl"), "utf8"), {
  slug: values.slug,
  name: values.name,
  domain: values.domain,
  timezone: values.timezone!,
  center: nums(values.center, 2, "center") as [number, number],
  bounds: nums(values.bounds, 4, "bounds") as [number, number, number, number],
});
const indexPath = path.join(dir, "index.ts");
const index = registerCity(readFileSync(indexPath, "utf8"), values.slug);

writeFileSync(target, config);
writeFileSync(indexPath, index);
mkdirSync(path.join(root, "data", values.slug), { recursive: true });

console.log(`✓ Created config/cities/${values.slug}.ts and registered it.
Next steps (docs/NEW_CITY.md):
  1. Fill the TBD values (null) in the config.
  2. pnpm boundaries:fetch --city ${values.slug}   (M2)
  3. pnpm db:sync-cities
  4. Add ${values.domain} to the Vercel project.`);
