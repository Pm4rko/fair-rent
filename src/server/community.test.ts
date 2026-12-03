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
  });

  it("stores contributions without any link to the person", () => {
    expect(Object.keys(getTableColumns(schema.rentContribution)).sort()).toEqual(
      ["canton", "createdMonth", "id", "leaseStartYear", "netRent", "rooms"].sort(),
    );
  });

  it("shows a canton only from ten contributions on, as the median", async () => {
    for (let i = 0; i < 9; i++) await share(await newUser(), 1500 + i * 100, "LU", 2);
    expect((await community.communityMedians(2)).LU).toBeUndefined();
    await share(await newUser(), 2400, "LU", 2);
    expect((await community.communityMedians(2)).LU).toEqual({ median: 1950, n: 10 });
  });
});
