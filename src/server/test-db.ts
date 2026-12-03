import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Points DATABASE_URL at a fresh SQLite file; call before importing anything from src/server. */
export function setupTestDatabase(): string {
  const url = `file:${join(mkdtempSync(join(tmpdir(), "fairrent-")), "test.db")}`;
  process.env.DATABASE_URL = url;
  process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret-1234";
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  return url;
}
