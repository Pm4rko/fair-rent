import { describe, it, expect } from "vitest";
import { averageRentPerM2, SIZE_ELASTICITY, tenureFactor, tenureLabel, tenureOf, typicalArea } from "./bfs";
import { compareAllCantons, compareToCanton, referenceRent } from "./compare";

describe("averageRentPerM2 (BFS T 09.03.03.05)", () => {
  it("returns francs per m² with one decimal", () => expect(averageRentPerM2("ZH", 3)?.avg).toBe(21.4));
  it("averages neighbouring classes for half rooms", () => expect(averageRentPerM2("ZH", 4.5)?.avg).toBe(Math.round(((19.5 + 18.9) / 2) * 10) / 10));
  it("returns null when BFS suppresses the value", () => expect(averageRentPerM2("AI", 1)).toBeNull());
});

describe("typicalArea and SIZE_ELASTICITY", () => {
  it("is the rooms average divided by the price per m²", () => expect(typicalArea("ZH", 3)?.area).toBeCloseTo(1732 / 21.4, 6));
  it("averages the half-room classes first", () => expect(typicalArea("ZH", 4.5)?.area).toBeCloseTo(2231 / 19.2, 6));
  it("is null without both values", () => expect(typicalArea("AI", 1)).toBeNull());
  it("grows rent less than area, as Swiss hedonic models with rooms controlled find", () => expect(SIZE_ELASTICITY).toBe(0.6));
});

describe("tenureOf: whole years lived in the flat, as BFS counts them", () => {
  const today = "2026-11-09";
  it("needs a move-in date, unless it is a new build", () => {
    expect(tenureOf(null, today)).toBeNull();
    expect(tenureOf(null, today, true)).toBe("neubau");
  });
  it("counts under two full years as a new tenancy, a new build as such", () => {
    expect(tenureOf("2026-11-01", today)).toBe("neu");
    expect(tenureOf("2024-11-10", today)).toBe("neu"); // one day short of two years
    expect(tenureOf("2026-11-01", today, true)).toBe("neubau");
    expect(tenureOf("2027-01-01", today)).toBe("neu"); // moving in later
  });
  it("puts the class edges where BFS does", () => {
    expect(tenureOf("2024-11-09", today)).toBe("2-5");
    expect(tenureOf("2021-11-09", today)).toBe("2-5");
    expect(tenureOf("2020-11-09", today)).toBe("6-10");
    expect(tenureOf("2015-11-09", today)).toBe("11-20");
    expect(tenureOf("2005-11-10", today)).toBe("11-20");
    expect(tenureOf("2005-11-09", today)).toBe("21+");
    expect(tenureOf("2010-01-01", today, true)).toBe("11-20"); // no longer a new build
  });
  it("names every class", () => expect(tenureLabel("neu")).toBe("neuer Mietvertrag"));
});

describe("tenureFactor (BFS T 09.03.03.64)", () => {
  it("is the class average against all tenancies in the canton", () => expect(tenureFactor("ZH", "neu")?.factor).toBeCloseTo(1853 / 1768, 6));
  it("is null where BFS suppresses the class", () => expect(tenureFactor("GL", "neubau")).toBeNull());
  it("marks bracketed values as uncertain", () => expect(tenureFactor("UR", "neubau")?.uncertain).toBe(true));
});

describe("referenceRent: rooms, then size against the typical size for those rooms, then tenancy", () => {
  const size = (area: number, rooms: number) => (area / typicalArea("ZH", rooms)!.area) ** SIZE_ELASTICITY;

  it("is the rooms average without further facts", () =>
    expect(referenceRent("ZH", 3)).toMatchObject({ avg: 1732, steps: [{ kind: "rooms", value: 1732 }] }));

  it("adjusts the rooms average for a flat smaller or bigger than usual", () => {
    const r = referenceRent("ZH", 4.5, { area: 80 })!;
    expect(r.avg).toBe(Math.round(2231 * size(80, 4.5)));
    expect(r.steps).toMatchObject([{ kind: "rooms", value: 2231 }, { kind: "area", area: 80, typical: 116, value: r.avg }]);
    expect(r.avg).toBeLessThan(2231); // 80 m² is small for 4.5 rooms
    expect(r.avg).toBeGreaterThan(Math.round(19.2 * 80)); // but not by the full price per m²: rooms count too
  });

  it("the room count still matters at the same area: more rooms, a little more rent", () => {
    const more = referenceRent("ZH", 4.5, { area: 80 })!.avg;
    const fewer = referenceRent("ZH", 2.5, { area: 80 })!.avg;
    expect(more).toBeGreaterThan(fewer);
    expect(more / fewer).toBeLessThan(1.15); // a few per cent per room, not the full rooms average
  });

  it("a typical size leaves the rooms average as it is", () =>
    expect(referenceRent("ZH", 3, { area: Math.round(1732 / 21.4) })!.avg).toBeCloseTo(1732, -1));

  it("then scales by what tenancies of the same length pay", () => {
    const r = referenceRent("ZH", 3, { area: 80, tenure: "neu" })!;
    expect(r.avg).toBe(Math.round(1732 * size(80, 3) * (1853 / 1768)));
    expect(r.steps.map((s) => s.kind)).toEqual(["rooms", "area", "tenure"]);
  });

  it("long tenancies get a lower reference", () => expect(referenceRent("ZH", 3, { tenure: "21+" })!.avg).toBe(Math.round(1732 * (1428 / 1768))));

  it("skips a refinement BFS has no value for, instead of dropping the comparison", () => {
    const r = referenceRent("GL", 3, { tenure: "neubau" })!;
    expect(r.steps.map((s) => s.kind)).toEqual(["rooms"]);
    expect(r.avg).toBe(referenceRent("GL", 3)!.avg);
  });
});

describe("compare with refinements", () => {
  it("rates against the refined reference", () => {
    // CHF 1'900 for 3 rooms in Zürich: +10 % on rooms alone, but usual for a new contract on 85 m².
    expect(compareToCanton(1900, 3, "ZH").rating).toBe("ueblich");
    expect(compareToCanton(1900, 3, "ZH", { area: 60 }).rating).toBe("deutlich-hoeher");
    expect(compareToCanton(1900, 3, "ZH", { area: 85, tenure: "neu" }).rating).toBe("ueblich");
  });
  it("applies the same facts in every canton", () =>
    expect(compareAllCantons(2000, 3, { area: 80 }).every((c) => c.avg === null || c.steps.some((s) => s.kind === "area"))).toBe(true));
});
