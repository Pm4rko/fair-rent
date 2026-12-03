import { describe, expect, it } from "vitest";
import { cantonProfile, perM2Overall, tenureProfile } from "./canton-profile";

describe("cantonProfile", () => {
  it("compares each room class with the Swiss average (BFS 2024)", () => {
    const three = cantonProfile("ZH").find((r) => r.klass === "3")!;
    expect(three.canton?.avg).toBe(1732);
    expect(three.swiss).toBe(1446);
    expect(three.diffPct).toBe(20); // (1732 − 1446) / 1446 = 19.8 %
  });

  it("ranks the cantons from the most expensive down", () => {
    const rank = (c: "ZG" | "ZH" | "JU") => cantonProfile(c).find((r) => r.klass === "3")!;
    expect(rank("ZG").rank).toBe(1);
    expect(rank("ZH").rank).toBe(2);
    expect(rank("JU").rank).toBe(rank("JU").ranked); // the cheapest of all cantons with a value
  });
});

describe("tenureProfile", () => {
  it("lists every tenancy length against all tenancies in the canton", () => {
    const p = tenureProfile("ZH");
    expect(p.total?.avg).toBe(1768);
    expect(p.rows.map((r) => r.tenure)).toEqual(["neubau", "neu", "2-5", "6-10", "11-20", "21+"]);
    expect(p.rows.find((r) => r.tenure === "21+")?.diffPct).toBe(-19);
  });
  it("has no value where BFS suppresses one", () => expect(tenureProfile("GL").rows[0]).toEqual({ tenure: "neubau", value: null, diffPct: null }));
});
describe("perM2Overall", () => {
  it("gives the canton and Swiss rent per m²", () => expect(perM2Overall("ZG")).toEqual({ canton: 21.5, swiss: 17.8 }));
});
