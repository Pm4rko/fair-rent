// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { getTableColumns } from "drizzle-orm";
import { setupTestDatabase } from "./test-db";

setupTestDatabase();
let community: typeof import("./community");
let auth: typeof import("./auth").auth;
let schema: typeof import("./schema");

beforeAll(async () => {
  await (await import("./db")).migrateDatabase();
  schema = await import("./schema");
  auth = (await import("./auth")).auth;
  community = await import("./community");
});

let n = 0;
async function newUser() {
  const r = await auth.api.signUpEmail({ body: { email: `u${++n}@example.test`, password: "langes-passwort-1", name: "" } });
  return r.user.id;
}
const share = (id: string, netRent = 2000, canton = "BE", rooms = 3.5) =>
  community.shareRent(id, { canton, rooms, netRent, leaseStartYear: 2024 });

describe("Miete teilen", () => {
  it("accepts one contribution per person and year", async () => {
    const id = await newUser();
    expect(await share(id)).toEqual({ ok: true });
    expect(await share(id)).toEqual({ error: "already-shared" });
  });

  it("rejects implausible input", async () => {
    const id = await newUser();
    expect(await community.shareRent(id, { canton: "XX", rooms: 3.5, netRent: 2000, leaseStartYear: 2024 })).toEqual({ error: "invalid" });
    expect(await community.shareRent(id, { canton: "BE", rooms: 3.3, netRent: 2000, leaseStartYear: 2024 })).toEqual({ error: "invalid" });
    expect(await community.shareRent(id, { canton: "BE", rooms: 3.5, netRent: 0, leaseStartYear: 2024 })).toEqual({ error: "invalid" });
    expect(await community.shareRent(id, { canton: "BE", rooms: 3.5, netRent: 2000, leaseStartYear: 3024 })).toEqual({ error: "invalid" });
    expect(await community.shareRent(id, { canton: "BE", rooms: 3.5, netRent: 2000, leaseStartYear: 2024, area: 3 })).toEqual({ error: "invalid" });
    expect(await community.shareRent(id, { canton: "BE", rooms: 3.5, netRent: 2000, leaseStartYear: 2024, extraCosts: -5 })).toEqual({ error: "invalid" });
  });

  it("keeps the optional details, and null when they are left out", async () => {
    const { db } = await import("./db");
    const { eq } = await import("drizzle-orm");
    const id = await newUser();
    expect(await community.shareRent(id, { canton: "GL", rooms: 4, netRent: 1777, leaseStartYear: 2023, extraCosts: 210, area: 92, nonProfit: true, furnished: false })).toEqual({ ok: true });
    const [row] = await db.select().from(schema.rentContribution).where(eq(schema.rentContribution.netRent, 1777));
    expect(row).toMatchObject({ extraCosts: 210, area: 92, nonProfit: true, furnished: false });
    await share(await newUser(), 1778, "GL", 4);
    const [plain] = await db.select().from(schema.rentContribution).where(eq(schema.rentContribution.netRent, 1778));
    expect(plain).toMatchObject({ extraCosts: null, area: null, nonProfit: null, furnished: null });
  });

  it("stores contributions without any link to the person", () => {
    expect(Object.keys(getTableColumns(schema.rentContribution)).sort()).toEqual(
      ["area", "canton", "createdMonth", "extraCosts", "furnished", "id", "leaseStartYear", "netRent", "nonProfit", "rooms"].sort(),
    );
  });

  it("shows a canton only from ten contributions on, as the median", async () => {
    for (let i = 0; i < 9; i++) await share(await newUser(), 1500 + i * 100, "LU", 2);
    expect((await community.communityMedians(2)).LU).toBeUndefined();
    await share(await newUser(), 2400, "LU", 2);
    expect((await community.communityMedians(2)).LU).toEqual({ median: 1950, n: 10 });
  });

  it("leaves no trace that links a contribution to its person: user.updated_at unchanged, storage order random", async () => {
    const { db } = await import("./db");
    const { eq, sql } = await import("drizzle-orm");
    const ids: string[] = [];
    for (let i = 0; i < 20; i++) ids.push(await newUser());
    const before = await db.select({ id: schema.user.id, at: schema.user.updatedAt }).from(schema.user);
    for (const [i, id] of ids.entries()) await share(id, 3001 + i, "UR", 2);
    for (const id of ids) {
      const [u] = await db.select({ at: schema.user.updatedAt }).from(schema.user).where(eq(schema.user.id, id));
      expect(u.at.getTime()).toBe(before.find((b) => b.id === id)!.at.getTime());
    }
    const stored = await db.all<{ net_rent: number }>(sql`select net_rent from rent_contribution where canton = 'UR' order by rowid`);
    const rents = stored.map((r) => r.net_rent);
    expect(rents).toHaveLength(20);
    expect(rents).not.toEqual([...rents].sort((a, b) => a - b));
  }, 20_000); // many inserts on SQLite; under a full parallel run it can pass the 5 s default
});
