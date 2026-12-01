import { describe, expect, it } from "vitest";
import { compareRent, ratingLabel } from "./compare";
import { findComparables } from "./demo-listings";

describe("compareRent", () => {
  it("matches the demo values", () => {
    const c = compareRent(2150, findComparables("8004", 3.5));
    expect(c).toMatchObject({
      count: 146,
      median: 1920,
      diffPct: 12,
      rating: "eher-hoch",
      cheaperOutOf10: 7,
    });
  });

  it.each([
    [2112, "ueblich"],
    [2400, "eher-hoch"],
    [2401, "deutlich-hoeher"],
    [1500, "ueblich"],
  ])("rates %d as %s", (rent, rating) => {
    const c = compareRent(rent, findComparables("8004", 3.5));
    expect(c).toMatchObject({ median: 1920, rating });
  });

  it("rates on the raw ratio, not the rounded percentage", () => {
    const comps = Array.from({ length: 20 }, () => 1920);
    // 2400.5 / 1920 − 1 = 25.03 % → shown as 25 %, but it is above the 25 % threshold
    expect(compareRent(2400.5, comps)).toMatchObject({ diffPct: 25, rating: "deutlich-hoeher" });
  });

  it("reports insufficient data below 20 comparables", () => {
    expect(compareRent(2000, new Array(19).fill(1900))).toEqual({ insufficient: true, count: 19 });
  });

  it("bins start at floor(min/width)*width", () => {
    const c = compareRent(2000, Array.from({ length: 20 }, (_, i) => 1510 + i * 10));
    if ("insufficient" in c) throw new Error("unexpected");
    expect(c.bins[0].from).toBe(1500);
    expect(c.bins.reduce((s, b) => s + b.count, 0)).toBe(20);
  });
});

describe("ratingLabel", () => {
  it("labels", () => {
    expect(ratingLabel("ueblich")).toBe("Üblich");
    expect(ratingLabel("eher-hoch")).toBe("Eher hoch");
    expect(ratingLabel("deutlich-hoeher")).toBe("Deutlich höher");
  });
});
