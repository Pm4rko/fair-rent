import { describe, expect, it } from "vitest";
import { cantonProfile } from "./canton-profile";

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
