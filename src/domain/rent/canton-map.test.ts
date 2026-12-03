import { describe, it, expect } from "vitest";
import { statSync } from "node:fs";
import map from "@/data/cantons-map.json";
import { CANTONS } from "./cantons";

describe("canton outlines (swisstopo swissBOUNDARIES3D, simplified)", () => {
  const [, , w, h] = map.viewBox.split(" ").map(Number);
  it("has exactly the 26 cantons", () =>
    expect(map.cantons.map((c) => c.code).sort()).toEqual(CANTONS.map((c) => c.code).sort()));
  it("has a drawable path for each", () => {
    for (const c of map.cantons) {
      expect(c.d.startsWith("M")).toBe(true);
      expect(c.d.length).toBeGreaterThan(50);
    }
  });
  it("places each label inside the view box", () => {
    for (const c of map.cantons) {
      expect(c.label[0]).toBeGreaterThan(0);
      expect(c.label[0]).toBeLessThan(w);
      expect(c.label[1]).toBeGreaterThan(0);
      expect(c.label[1]).toBeLessThan(h);
    }
  });
  it("stays small enough to ship with the page", () => expect(statSync("src/data/cantons-map.json").size).toBeLessThan(70_000));
});
