import { describe, it, expect } from "vitest";
import { compareRent, type Comparison } from "@/domain/rent/compare";
import { findComparables } from "@/domain/rent/demo-listings";
import { textW, zoneLabels } from "./chart-layout";

const comparison = (plz: string, rooms: number, rent: number) => compareRent(rent, findComparables(plz, rooms)) as Comparison;

function expectNoOverlap(labels: ReturnType<typeof zoneLabels>, w: number) {
  const fs = w >= 520 ? 13 : 12;
  for (const [i, l] of labels.entries()) {
    expect(l.tx).toBeGreaterThanOrEqual(0);
    expect(l.tx + textW(l.label, fs)).toBeLessThanOrEqual(w);
    expect(l.tx).toBeGreaterThanOrEqual(l.x0 - 4); // starts inside its own zone
    expect(l.tx).toBeLessThan(l.x1);
    const next = labels[i + 1];
    if (next) expect(l.tx + textW(l.label, fs) + 8).toBeLessThanOrEqual(next.tx + 0.01);
  }
}

describe("zoneLabels", () => {
  it("shows all three labels for the Zürich demo on phone and desktop", () => {
    const c = comparison("8004", 3.5, 2150);
    for (const w of [318, 720]) {
      const labels = zoneLabels(c, 2150, w);
      expect(labels.map((l) => l.label)).toEqual(["Üblich", "Eher hoch", "Deutlich höher"]);
      expectNoOverlap(labels, w);
    }
  });

  it("never overlaps on a phone for Basel 2.5 rooms and drops the label of a too narrow zone", () => {
    for (const rent of [1300, 1600, 1800, 1875]) {
      const c = comparison("4051", 2.5, rent);
      const labels = zoneLabels(c, rent, 318);
      expectNoOverlap(labels, 318);
      expect(labels.length).toBeGreaterThan(0);
    }
    expect(zoneLabels(comparison("4051", 2.5, 1800), 1800, 318).map((l) => l.label)).not.toContain("Deutlich höher");
  });

  it("never overlaps for Bern 2.5 rooms", () => {
    const c = comparison("3011", 2.5, 1500);
    expectNoOverlap(zoneLabels(c, 1500, 318), 318);
  });
});
