// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";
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

  it("never rate-limits the session lookup that every page makes, but still limits sign-in", async () => {
    const req = (path: string, init?: RequestInit) =>
      auth.handler(new Request(`${process.env.BETTER_AUTH_URL}/api/auth${path}`, { ...init, headers: { "x-forwarded-for": "203.0.113.9", "content-type": "application/json", ...init?.headers } }));
    const lookups = await Promise.all(Array.from({ length: 40 }, () => req("/get-session")));
    expect(lookups.filter((r) => r.status === 429)).toHaveLength(0);
    const body = JSON.stringify({ email: "c@example.test", password: "falsches-passwort-9" });
    const tries = [];
    for (let i = 0; i < 4; i++) tries.push((await req("/sign-in/email", { method: "POST", body })).status);
    expect(tries.at(-1)).toBe(429);
  });

  it("has no second deletion path: Better Auth's own delete-user endpoint is off (the app deletes via /konto)", async () => {
    const res = await signUp("del@example.test", "langes-passwort-1");
    const cookie = res.headers.get("set-cookie")!.split(";")[0];
    await auth.handler(new Request(`${process.env.BETTER_AUTH_URL}/api/auth/delete-user`, { method: "POST", headers: { cookie, "content-type": "application/json", origin: process.env.BETTER_AUTH_URL! }, body: "{}" }));
    expect((await signIn("del@example.test", "langes-passwort-1")).status).toBe(200);
  });

  it("signs out every other device when the password is reset", async () => {
    const { mailer } = await import("./auth");
    const send = vi.spyOn(mailer, "send");
    await signUp("reset@example.test", "langes-passwort-1");
    const cookie = (await signIn("reset@example.test", "langes-passwort-1")).headers.get("set-cookie")!.split(";")[0];
    await auth.api.requestPasswordReset({ body: { email: "reset@example.test", redirectTo: "/passwort-neu" } });
    const link = send.mock.calls.at(-1)![0].link!;
    const token = new URL(link).pathname.split("/").pop()!;
    await auth.api.resetPassword({ body: { token, newPassword: "neues-passwort-22" } });
    expect(await auth.api.getSession({ headers: new Headers({ cookie }) })).toBeNull();
  });
});
