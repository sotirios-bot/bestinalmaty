// MapLibre loads its web worker from a separate file that bundlers don't emit.
// Copy it into public/ (served as /vendor/maplibre/…); runs on install, dev and build.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const pkgPath = require.resolve("maplibre-gl/package.json");
const { version } = JSON.parse(readFileSync(pkgPath, "utf8"));
const out = join(process.cwd(), "public", "vendor", "maplibre");
mkdirSync(out, { recursive: true });
copyFileSync(join(dirname(pkgPath), "dist", "maplibre-gl-worker.mjs"), join(out, "maplibre-gl-worker.mjs"));
console.log(`✓ maplibre worker ${version} copied to public/vendor/maplibre`);
