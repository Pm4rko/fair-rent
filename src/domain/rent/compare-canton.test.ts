import { averageRent } from "./bfs";
import { describe, it, expect } from "vitest";
import { compareAllCantons, compareToCanton } from "./compare";

describe("compareToCanton", () => {
  it("compares with the canton average for the room count", () => {
    const c = compareToCanton(2150, 3.5, "ZH");
    expect(c).toMatchObject({ canton: "ZH", avg: 1874, diffChf: 2150 - 1874, rating: "eher-hoch" });
    expect(c.diffPct).toBeCloseTo(14.7, 1);
  });
  it("rates a rent below the average as usual", () => expect(compareToCanton(1500, 3.5, "ZH").rating).toBe("ueblich"));
  it("rates on the whole percentage that is shown, so «+10 %» is never «eher hoch»", () => {
    const avg = averageRent("ZH", 3)!.avg;
    for (const [factor, shown, rating] of [[1.104, 10, "ueblich"], [1.106, 11, "eher-hoch"], [1.254, 25, "eher-hoch"], [1.256, 26, "deutlich-hoeher"]] as const) {
      const c = compareToCanton(Math.round(avg * factor), 3, "ZH");
      expect(Math.round(c.diffPct!)).toBe(shown);
      expect(c.rating).toBe(rating);
    }
  });

  it("puts exactly +10 % in usual and exactly +25 % in rather high", () => {
    expect(compareToCanton(1732 * 1.1, 3, "ZH").rating).toBe("ueblich");
    expect(compareToCanton(1732 * 1.25, 3, "ZH").rating).toBe("eher-hoch");
    expect(compareToCanton(1732 * 1.255 + 1, 3, "ZH").rating).toBe("deutlich-hoeher"); // shows +26 %
  });
  it("gives no numbers and no rating where BFS publishes none", () =>
    expect(compareToCanton(900, 1, "AI")).toEqual({ canton: "AI", avg: null, ci: null, uncertain: false, diffChf: null, diffPct: null, rating: null, steps: [] }));
});

describe("compareAllCantons", () => {
  it("covers all 26 cantons in BFS order", () => {
    const all = compareAllCantons(2150, 3.5);
    expect(all).toHaveLength(26);
    expect(all[0].canton).toBe("ZH");
    expect(all.at(-1)!.canton).toBe("JU");
  });
});

import { ratingLabel } from "./compare";
describe("ratingLabel", () => {
  it("names the three levels", () =>
    expect(["ueblich", "eher-hoch", "deutlich-hoeher"].map((r) => ratingLabel(r as never))).toEqual(["Üblich", "Eher hoch", "Deutlich höher"]));
});
