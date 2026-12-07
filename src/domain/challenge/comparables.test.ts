import { describe, expect, it } from "vitest";
import { comparableIssues, summariseComparables, type Comparable } from "./comparables";

const own = { plz: "8004", rooms: 3.5, netRent: 2150, area: 80, builtYear: 1990 };
const flat = (o: Partial<Comparable> = {}): Comparable => ({ address: "Musterweg 1", plz: "8004", rooms: 3.5, area: 78, builtYear: 1985, netRent: 1800, similar: true, ...o });

describe("comparableIssues", () => {
  it("accepts a flat like the own one", () => expect(comparableIssues(flat(), own)).toEqual([]));
  it("names every criterion that does not fit", () =>
    expect(comparableIssues(flat({ plz: "8005", rooms: 4.5, area: 100, builtYear: 2015, similar: false }), own)).toEqual([
      "andere PLZ: Vergleichswohnungen müssen im selben Ort oder Quartier liegen",
      "andere Zimmerzahl",
      "Fläche weicht mehr als 15 % ab",
      "Baujahr weicht mehr als 10 Jahre ab",
      "Ausstattung und Zustand nicht ähnlich",
    ]));
  it("skips area and year when either side is unknown", () => {
    expect(comparableIssues(flat({ area: null, builtYear: null }), own)).toEqual([]);
    expect(comparableIssues(flat({ area: 200 }), { ...own, area: null })).toEqual([]);
  });
});

describe("summariseComparables", () => {
  it("counts only usable flats and needs five", () => {
    const list = [flat({ netRent: 1700 }), flat({ netRent: 1800 }), flat({ netRent: 1900 }), flat({ netRent: 1800 }), flat({ plz: "8005" })];
    const s = summariseComparables(list, own);
    expect(s).toMatchObject({ enough: false, avg: 1800, max: 1900, diffPct: 19.4 });
    expect(s.usable).toHaveLength(4);
    expect(summariseComparables([...list, flat({ netRent: 1800 })], own).enough).toBe(true);
  });
  it("is empty without usable flats", () =>
    expect(summariseComparables([flat({ similar: false })], own)).toEqual({ usable: [], enough: false, avg: null, max: null, diffPct: null }));
});
