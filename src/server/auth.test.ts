// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { setupTestDatabase } from "./test-db";

setupTestDatabase();
let auth: typeof import("./auth").auth;

beforeAll(async () => {
  const { migrateDatabase } = await import("./db");
  await migrateDatabase();
  auth = (await import("./auth")).auth;
});

const signUp = (email: string, password: string) =>
  auth.api.signUpEmail({ body: { email, password, name: "" }, asResponse: true });
const signIn = (email: string, password: string) =>
  auth.api.signInEmail({ body: { email, password }, asResponse: true });

describe("accounts (Better Auth on libSQL)", () => {
  it("signs up and signs in with email and password", async () => {
    expect((await signUp("a@example.test", "langes-passwort-1")).status).toBe(200);
    const res = await signIn("a@example.test", "langes-passwort-1");
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toMatch(/session_token=.*HttpOnly/i);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const wrong = await signIn("a@example.test", "falsches-passwort-9");
    const unknown = await signIn("niemand@example.test", "irgendein-passwort");
    expect(wrong.status).toBe(unknown.status);
    expect((await wrong.json()).code).toBe((await unknown.json()).code);
  });

  it("rejects a password shorter than 10 characters", async () => {
    expect((await signUp("b@example.test", "kurz-123")).status).toBe(400);
  });
});
