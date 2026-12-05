import "server-only";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { databaseEnv } from "./db-env";
import * as schema from "./schema";

/** libSQL/SQLite: a local file by default, Turso (EU region) on Vercel through the integration's variables. */
const client = createClient(databaseEnv());

export const db = drizzle(client, { schema });

/** Applies the SQL migrations in /drizzle (tests and `npm run db:migrate`). */
export const migrateDatabase = () => migrate(db, { migrationsFolder: "drizzle" });
