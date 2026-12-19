import { defineConfig } from "drizzle-kit";

/** Public (non-personal) schema. PII has its own config: drizzle.pii.config.ts */
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema/public.ts",
  out: "./drizzle/public",
  schemaFilter: ["public"],
  extensionsFilters: ["postgis"],
  migrations: { table: "__drizzle_migrations_public", schema: "public" },
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "" },
  strict: true,
});
