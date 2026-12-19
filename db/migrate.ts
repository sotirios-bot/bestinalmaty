import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

/** Runs public and pii migrations. Uses unpooled URLs when available (Neon). */
export async function runMigrations(env: NodeJS.ProcessEnv = process.env) {
  const publicUrl = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;
  const piiUrl = env.PII_DATABASE_URL_UNPOOLED || env.PII_DATABASE_URL || publicUrl;
  if (!publicUrl) throw new Error("DATABASE_URL is not set");

  const targets = [
    { name: "public", url: publicUrl, folder: "drizzle/public", table: "__drizzle_migrations_public", schema: "public" },
    { name: "pii", url: piiUrl!, folder: "drizzle/pii", table: "__drizzle_migrations_pii", schema: "pii" },
  ];

  for (const t of targets) {
    const sql = postgres(t.url, { max: 1, onnotice: () => {} });
    try {
      await migrate(drizzle(sql), { migrationsFolder: t.folder, migrationsTable: t.table, migrationsSchema: t.schema });
      console.log(`✓ ${t.name} migrations applied`);
    } finally {
      await sql.end();
    }
  }
}
