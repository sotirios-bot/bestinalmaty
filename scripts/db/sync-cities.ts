import { CITIES } from "@/config/cities";
import { syncCities } from "@/db/sync-cities";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const reset = process.argv.includes("--reset-category-toggles");

syncCities(url, CITIES, { resetCategoryToggles: reset })
  .then(() => console.log(`✓ synced ${CITIES.length} city config(s): ${CITIES.map((c) => c.slug).join(", ")}`))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
