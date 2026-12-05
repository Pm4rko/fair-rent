// Shared by the app (db.ts) and drizzle-kit (drizzle.config.ts), so both reach the same database.
// The Vercel × Turso integration names its variables after a chosen prefix; these are the names it can produce.
const pick = (...names: string[]) => names.map((n) => process.env[n]).find(Boolean);

export function databaseEnv(): { url: string; authToken?: string } {
  const url = pick("DATABASE_URL", "DATABASE_TURSO_DATABASE_URL", "TURSO_DATABASE_URL") ?? "file:data/fairrent.db";
  const authToken = pick("DATABASE_AUTH_TOKEN", "DATABASE_TURSO_AUTH_TOKEN", "DATABASE_TOKEN", "TURSO_AUTH_TOKEN");
  if (!url.startsWith("file:") && !authToken) {
    // Names only, never values: tells which variable the integration created.
    const seen = Object.keys(process.env).filter((k) => /DATABASE|TURSO|LIBSQL/.test(k));
    throw new Error(`Turso-Token fehlt. Gefundene Variablen: ${seen.join(", ") || "keine"}`);
  }
  return { url, authToken };
}
