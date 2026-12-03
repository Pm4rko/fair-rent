import { describe, it, expect } from "vitest";
import data from "@/data/bfs-rents-2024.json";
import { averageRent } from "./bfs";
import { CANTONS, isCantonCode } from "./cantons";

describe("averageRent (BFS 2024, net rent by rooms and canton)", () => {
  it("returns the published value for whole rooms", () => expect(averageRent("ZH", 3)?.avg).toBe(1732));
  it("averages neighbouring classes for half rooms", () => expect(averageRent("ZH", 3.5)?.avg).toBe(Math.round((1732 + 2016) / 2)));
  it("maps 5+ to the mean of 5 and 6+", () => expect(averageRent("ZH", 5.5)?.avg).toBe(Math.round((2446 + 3236) / 2)));
  it("uses class 1 for one room", () => expect(averageRent("BE", 1)?.avg).toBe(805));
  it("maps 1.5 rooms to the mean of 1 and 2", () => expect(averageRent("BE", 1.5)?.avg).toBe(Math.round((805 + 1078) / 2)));
  it("returns null when a needed class is suppressed", () => expect(averageRent("AI", 1)).toBeNull());
  it("has all 26 cantons", () => expect(Object.keys(data.cantons)).toHaveLength(26));
});

describe("cantons", () => {
  it("lists 26 unique codes", () => expect(new Set(CANTONS.map((c) => c.code)).size).toBe(26));
  it("recognises codes", () => {
    expect(isCantonCode("ZH")).toBe(true);
    expect(isCantonCode("XX")).toBe(false);
  });

  it("marks values the BFS shows in brackets (fewer than 50 observations) as uncertain", () => {
    // In the xlsx the brackets are a number format, not text: 26 averages in the 2024 sheet.
    expect(averageRent("UR", 1)?.uncertain).toBe(true);
    expect(averageRent("JU", 1)?.uncertain).toBe(true);
    expect(averageRent("AI", 2)?.uncertain).toBe(true);
    expect(averageRent("ZH", 3)?.uncertain).toBe(false);
    expect(averageRent("UR", 1.5)?.uncertain).toBe(true); // half room: uncertain if either class is
    const flagged = Object.values(data.cantons).flatMap((c) => Object.values(c)).filter((v) => v?.uncertain);
    expect(flagged).toHaveLength(26);
  });
});
