import { defineConfig } from "drizzle-kit";
import { databaseEnv } from "./src/server/db-env";

export default defineConfig({
  dialect: "turso",
  schema: "./src/server/schema.ts",
  out: "./drizzle",
  dbCredentials: databaseEnv(),
});
