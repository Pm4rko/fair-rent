// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { setupTestDatabase } from "./test-db";
import { initialFlowState, type FlowState } from "@/state/flow";

setupTestDatabase();
let account: typeof import("./account");
let auth: typeof import("./auth").auth;
let db: typeof import("./db").db;
let schema: typeof import("./schema");

beforeAll(async () => {
  const d = await import("./db");
  await d.migrateDatabase();
  db = d.db;
  schema = await import("./schema");
  auth = (await import("./auth")).auth;
  account = await import("./account");
});

async function newUser(email: string) {
  const r = await auth.api.signUpEmail({ body: { email, password: "langes-passwort-1", name: "" } });
  return r.user.id;
}

const state: FlowState = {
  ...initialFlowState,
  rent: { rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "ZH", plz: null, place: null },
};

describe("account data", () => {
  it("saves and restores the flow snapshot", async () => {
    const id = await newUser("snap@example.test");
    expect(await account.loadSnapshot(id)).toBeNull();
    await account.saveSnapshot(id, state);
    expect(await account.loadSnapshot(id)).toEqual(state);
  });

  it("rejects a snapshot that the flow loader would not accept", async () => {
    const id = await newUser("bad@example.test");
    await expect(account.saveSnapshot(id, { ...state, rent: { ...state.rent!, rooms: 99 } })).rejects.toThrow();
  });

  it("stores the reminder deadline", async () => {
    const id = await newUser("remind@example.test");
    await account.setReminder(id, "2026-12-01");
    expect(await account.getReminder(id)).toBe("2026-12-01");
  });

  it("deletes everything about the person but keeps anonymous contributions", async () => {
    const id = await newUser("weg@example.test");
    await account.saveSnapshot(id, state);
    await account.setReminder(id, "2026-12-01");
    await db.insert(schema.rentContribution).values({ canton: "ZH", rooms: 3.5, netRent: 2100, leaseStartYear: 2026, createdMonth: "2026-12" });
    const before = (await db.select().from(schema.rentContribution)).length;
    await account.deleteAccount(id);
    expect(await db.select().from(schema.user).where((await import("drizzle-orm")).eq(schema.user.id, id))).toHaveLength(0);
    expect(await account.loadSnapshot(id)).toBeNull();
    expect(await account.getReminder(id)).toBeNull();
    expect((await db.select().from(schema.rentContribution)).length).toBe(before);
  });
});
