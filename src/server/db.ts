import "server-only";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import * as schema from "./schema";

/** libSQL/SQLite: a local file by default, a libSQL server (e.g. Turso, EU region) via DATABASE_URL in production. */
const client = createClient({
  url: process.env.DATABASE_URL ?? "file:data/fairrent.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });

/** Applies the SQL migrations in /drizzle (tests and `npm run db:migrate`). */
export const migrateDatabase = () => migrate(db, { migrationsFolder: "drizzle" });
