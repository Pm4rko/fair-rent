import { configDefaults, defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./src/test/server-only-stub.ts", import.meta.url)),
    },
  },
  test: {
    env: { NEXT_PUBLIC_DEMO_TODAY: "2026-11-09", NEXT_PUBLIC_AI_ANALYSIS: "off" },
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    exclude: [...configDefaults.exclude, ".claude/**"],
    // The full run builds 51 jsdom environments in parallel; with a dev server alongside, the SQLite setup hooks took
    // over the 10 s default and single tests over 5 s. Generous limits: a real hang still fails, just later.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
