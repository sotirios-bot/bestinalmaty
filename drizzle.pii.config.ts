import { defineConfig } from "drizzle-kit";

/** Personal-data schema. Runs against PII_DATABASE_URL (defaults to DATABASE_URL). */
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema/pii.ts",
  out: "./drizzle/pii",
  schemaFilter: ["pii"],
  migrations: { table: "__drizzle_migrations_pii", schema: "pii" },
  dbCredentials: {
    url: process.env.PII_DATABASE_URL_UNPOOLED || process.env.PII_DATABASE_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
  strict: true,
});
