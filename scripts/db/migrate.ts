import { runMigrations } from "@/db/migrate";

runMigrations().catch((err) => {
  console.error(err);
  process.exit(1);
});
