import { setWorkerUrl } from "maplibre-gl";
import pkg from "maplibre-gl/package.json";

/** The worker file is copied to public/ by scripts/copy-maplibre-worker.mjs; the version busts caches on upgrade. */
setWorkerUrl(`/vendor/maplibre/maplibre-gl-worker.mjs?v=${pkg.version}`);
