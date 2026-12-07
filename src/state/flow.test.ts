import { describe, expect, it } from "vitest";
import { flowReducer, hasAddress, hasRentInput, initialFlowState, isZurich, loadFlow, saveFlow, type RentInput } from "./flow";

const rent: RentInput = { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "ZH" };
const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("flowReducer", () => {
  it("has the documented defaults", () => {
    expect(initialFlowState.contract).toEqual({ input: null });
    expect(initialFlowState.challenge).toEqual({ filing: "self", reminderSet: false, begleitungPaid: false, comparables: [], builtYear: null });
  });
  it("handles every action", () => {
    let s = flowReducer(initialFlowState, { type: "setRent", rent });
    expect(s.rent).toEqual(rent);
    s = flowReducer(s, { type: "setChallengeFacts", previousRent: 1890, hardship: false });
    expect([s.previousRent, s.hardship]).toEqual([1890, false]);
    s = flowReducer(s, { type: "setContractInput", input: { kind: "sample" } });
    expect(s.contract.input).toEqual({ kind: "sample" });
    s = flowReducer(s, { type: "setFiling", filing: "begleitung" });
    s = flowReducer(s, { type: "reminderSet" });
    s = flowReducer(s, { type: "begleitungPaid" });
    s = flowReducer(s, { type: "setBuiltYear", builtYear: 1985 });
    const flat = { address: "Musterweg 1", plz: "8004", rooms: 3.5, area: null, builtYear: null, netRent: 1800, similar: true };
    s = flowReducer(s, { type: "setComparables", comparables: [flat] });
    expect(s.challenge).toEqual({ filing: "begleitung", reminderSet: true, begleitungPaid: true, comparables: [flat], builtYear: 1985 });
    expect(flowReducer(s, { type: "reset" })).toEqual(initialFlowState);
  });
  it("clearContract resets only the contract part", () => {
    let s = flowReducer(initialFlowState, { type: "setRent", rent });
    s = flowReducer(s, { type: "setContractInput", input: { kind: "sample" } });
    s = flowReducer(s, { type: "clearContract" });
    expect(s.contract).toEqual(initialFlowState.contract);
    expect(s.rent).toEqual(rent);
  });
});

describe("persistence", () => {
  it("falls back to initial on bad JSON, null storage, wrong shape, throwing storage", () => {
    expect(loadFlow({ getItem: () => "{bad" })).toEqual(initialFlowState);
    expect(loadFlow(null)).toEqual(initialFlowState);
    expect(loadFlow({ getItem: () => JSON.stringify({ rent: { plz: 1 } }) })).toEqual(initialFlowState);
    expect(loadFlow({ getItem: () => JSON.stringify({ ...initialFlowState, contract: { input: { kind: "x" } } }) })).toEqual(initialFlowState);
    expect(loadFlow({ getItem: () => { throw new Error("denied"); } })).toEqual(initialFlowState);
  });
  it.each([
    ["netRent 0", { rent: { ...rent, netRent: 0 } }],
    ["netRent negative", { rent: { ...rent, netRent: -5 } }],
    ["rooms 0.5", { rent: { ...rent, rooms: 0.5 } }],
    ["rooms 9999", { rent: { ...rent, rooms: 9999 } }],
    ["previousRent negative", { previousRent: -1 }],
    ["previousRent 0", { previousRent: 0 }],
    ["file size negative", { contract: { ...initialFlowState.contract, input: { kind: "file", name: "a.pdf", size: -1 } } }],
    ["plz not Swiss", { rent: { ...rent, plz: "0800" } }],
    ["plz with text", { rent: { ...rent, plz: "8004<script>" } }],
    ["place too long", { rent: { ...rent, place: "x".repeat(101) } }],
    ["netRent over 50'000", { rent: { ...rent, netRent: 50_001 } }],
    ["previousRent over 50'000", { previousRent: 50_001 }],
    ["rooms not in 0.5 steps", { rent: { ...rent, rooms: 3.3 } }],
    ["file name too long", { contract: { ...initialFlowState.contract, input: { kind: "file", name: `${"a".repeat(252)}.pdf`, size: 1 } } }],
    ["begleitungPaid missing", { challenge: { filing: "self", reminderSet: false } }],
    ["comparable without address", { challenge: { ...initialFlowState.challenge, comparables: [{ address: "", plz: "8004", rooms: 3.5, area: null, builtYear: null, netRent: 1800, similar: true }] } }],
    ["more than 10 comparables", { challenge: { ...initialFlowState.challenge, comparables: Array(11).fill({ address: "A 1", plz: "8004", rooms: 3.5, area: null, builtYear: null, netRent: 1800, similar: true }) } }],
    ["building year with text", { challenge: { ...initialFlowState.challenge, builtYear: "1985" } }],
  ])("rejects out-of-range value: %s", (_n, patch) => {
    const blob = JSON.stringify({ ...initialFlowState, ...patch });
    expect(loadFlow({ getItem: () => blob })).toEqual(initialFlowState);
  });
  it("reads older sessions without comparables as an empty list", () => {
    const old = { ...initialFlowState, challenge: { filing: "self", reminderSet: false, begleitungPaid: false } };
    expect(loadFlow({ getItem: () => JSON.stringify(old) }).challenge).toEqual(initialFlowState.challenge);
  });
  it("round-trips and saveFlow swallows errors", () => {
    const st = mem();
    let s = flowReducer(initialFlowState, { type: "setRent", rent });
    s = flowReducer(s, { type: "begleitungPaid" });
    saveFlow(st, s);
    expect(loadFlow(st)).toEqual(s);
    expect(() => saveFlow({ setItem: () => { throw new Error("quota"); } }, s)).not.toThrow();
    expect(() => saveFlow(null, s)).not.toThrow();
  });
});

describe("hasRentInput", () => {
  it("is false initially, true with rent", () => {
    expect(hasRentInput(initialFlowState)).toBe(false);
    expect(hasRentInput(flowReducer(initialFlowState, { type: "setRent", rent }))).toBe(true);
  });
});

describe("rent without location (canton map)", () => {
  const store = (raw: string) => ({ getItem: () => raw });
  it("loads a v1 flow saved before cantons existed", () => {
    const old = { ...initialFlowState, rent: { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: null } };
    expect(loadFlow(store(JSON.stringify(old))).rent).toEqual({ ...old.rent, canton: null });
  });
  it("loads a rent with only rooms, rent and canton", () => {
    const s = { ...initialFlowState, rent: { rooms: 2, netRent: 1500, handover: null, canton: "BE", plz: null, place: null } };
    expect(loadFlow(store(JSON.stringify(s))).rent).toEqual(s.rent);
  });
  it("rejects an unknown canton", () => {
    const s = { ...initialFlowState, rent: { rooms: 2, netRent: 1500, handover: null, canton: "XX", plz: null, place: null } };
    expect(loadFlow(store(JSON.stringify(s)))).toEqual(initialFlowState);
  });
  it("sets the canton chosen on the map", () => {
    const s = flowReducer(flowReducer(initialFlowState, { type: "setRent", rent: { ...rent, canton: null } }), { type: "setCanton", canton: "LU" });
    expect(s.rent?.canton).toBe("LU");
  });
  it("knows when the petition address is complete and when Zürich rules apply", () => {
    expect(hasAddress(rent)).toBe(true);
    expect(hasAddress({ ...rent, plz: null })).toBe(false);
    expect(isZurich({ ...rent, plz: null, canton: "ZH" })).toBe(true);
    expect(isZurich({ ...rent, plz: "3011", canton: "BE" })).toBe(false);
  });
});

describe("area and new build (optional, sharpen the comparison)", () => {
  const store = (raw: string) => ({ getItem: () => raw });
  const rent = { rooms: 3, netRent: 1900, handover: null, canton: "ZH", plz: null, place: null };
  it("loads them when given", () => {
    const s = { ...initialFlowState, rent: { ...rent, area: 78, newBuild: true } };
    expect(loadFlow(store(JSON.stringify(s))).rent).toEqual(s.rent);
  });
  it("rejects an area no flat has", () => {
    for (const area of [5, 1000, "78"]) expect(loadFlow(store(JSON.stringify({ ...initialFlowState, rent: { ...rent, area } })))).toEqual(initialFlowState);
  });
});
