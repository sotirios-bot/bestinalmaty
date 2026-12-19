import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname),
      // Next-only modules are stubbed for unit tests.
      "server-only": path.resolve(import.meta.dirname, "tests/stubs/empty.ts"),
      "next/cache": path.resolve(import.meta.dirname, "tests/stubs/next-cache.ts"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Database tests share one disposable database, so test files run one at a time.
    fileParallelism: false,
  },
});
