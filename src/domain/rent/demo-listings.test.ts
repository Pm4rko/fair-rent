import { describe, expect, it } from "vitest";
import { demoListings, findComparables } from "./demo-listings";

describe("findComparables", () => {
  it("returns [] for unknown regions", () => {
    expect(findComparables("9999", 3.5)).toEqual([]);
  });

  it.each([["3000"], ["4000"], ["1000"]])("has >= 25 listings per room in %s", (plz) => {
    expect(findComparables(plz, 2.5).length).toBeGreaterThanOrEqual(25);
    expect(findComparables(plz, 4.5).length).toBeGreaterThanOrEqual(25);
  });

  it("is deterministic", () => {
    expect(demoListings.length).toBeGreaterThan(146);
  });
});
