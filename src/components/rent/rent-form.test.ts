import { describe, it, expect } from "vitest";
import { prefillHash, readPrefill, stepRooms, summarise, validateRentForm } from "./rent-form";

const demo = { location: "", rooms: "3.5", netRent: "2'150", handover: "2026-11-01", canton: "" };
const petition = { ...demo, location: "8004 Zürich", canton: "ZH" };

describe("validateRentForm – comparison", () => {
  it("accepts rooms and net rent without any location", () => {
    expect(validateRentForm(demo)).toEqual({
      ok: true,
      rent: { rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: null, plz: null, place: null },
    });
  });

  it("keeps a canton chosen earlier on the map", () => {
    expect(validateRentForm({ ...demo, canton: "BE" })).toMatchObject({ ok: true, rent: { canton: "BE" } });
  });

  it("ignores an unknown canton code", () => {
    expect(validateRentForm({ ...demo, canton: "XX" })).toMatchObject({ ok: true, rent: { canton: null } });
  });

  it("rejects a net rent with letters", () => {
    const r = validateRentForm({ ...demo, netRent: "abc" });
    expect(r.ok ? null : r.errors.netRent).toBe("Bitte gib die Nettomiete in Franken an, z. B. 2'150.");
  });

  it("treats an empty handover as null", () => {
    const r = validateRentForm({ ...demo, handover: "" });
    expect(r.ok && r.rent.handover).toBeNull();
  });

  it("accepts rooms in 0.5 steps, a comma and 5+", () => {
    expect(validateRentForm({ ...demo, rooms: "4,5" })).toMatchObject({ ok: true, rent: { rooms: 4.5 } });
    expect(validateRentForm({ ...demo, rooms: "5+" })).toMatchObject({ ok: true, rent: { rooms: 5.5 } });
    expect(validateRentForm({ ...demo, rooms: "5.5" })).toMatchObject({ ok: true, rent: { rooms: 5.5 } });
    for (const rooms of ["", "0.5", "3.3", "6", "drei"]) {
      const r = validateRentForm({ ...demo, rooms });
      expect(r.ok ? null : r.errors.rooms).toBeTruthy();
    }
  });

  it("flags an implausibly high net rent", () => {
    expect(validateRentForm({ ...demo, netRent: "50'000" }).ok).toBe(true);
    const r = validateRentForm({ ...demo, netRent: "50'001" });
    expect(r.ok ? null : r.errors.netRent).toBe("Bitte prüfe die Nettomiete – sie scheint sehr hoch.");
  });

  it("rejects an invalid handover date and reports all errors at once", () => {
    const r = validateRentForm({ ...demo, rooms: "", netRent: "", handover: "2026-13-01" });
    expect(r.ok ? null : Object.keys(r.errors).sort()).toEqual(["handover", "netRent", "rooms"]);
  });
});

describe("validateRentForm – petition (challenge mini-form)", () => {
  it("accepts PLZ, Ort and canton", () => {
    expect(validateRentForm(petition, { petition: true })).toMatchObject({
      ok: true,
      rent: { plz: "8004", place: "Zürich", canton: "ZH" },
    });
  });

  it("requires PLZ, Ort and canton for the petition", () => {
    const r = validateRentForm({ ...demo, handover: "2026-11-01" }, { petition: true });
    expect(r.ok ? null : Object.keys(r.errors).sort()).toEqual(["canton", "location"]);
  });

  it("requires the handover", () => {
    const r = validateRentForm({ ...petition, handover: "" }, { petition: true });
    expect(r.ok ? null : r.errors.handover).toBe("Bitte gib das Datum der Übergabe an.");
  });

  it("takes a handover from 30 days back to one year ahead", () => {
    const at = (handover: string) => validateRentForm({ ...petition, handover }, { petition: true, today: "2026-11-09" });
    expect(at("2026-10-10").ok).toBe(true); // deadline today
    expect(at("2027-11-09").ok).toBe(true);
    const old = at("2026-10-09");
    expect(old.ok ? null : old.errors.handover).toMatch(/mehr als 30 Tage zurück/);
    const far = at("2027-11-10");
    expect(far.ok ? null : far.errors.handover).toMatch(/mehr als ein Jahr in der Zukunft/);
  });

  it("fills in Zürich for a bare 80xx PLZ and asks for the place otherwise", () => {
    expect(validateRentForm({ ...petition, location: "8004" }, { petition: true })).toMatchObject({ ok: true, rent: { place: "Zürich" } });
    const r = validateRentForm({ ...petition, location: "3011", canton: "BE" }, { petition: true });
    expect(r.ok ? null : r.errors.location).toBe("Bitte gib PLZ und Ort an, z. B. 8004 Zürich.");
  });

  it("rejects a place longer than 100 characters", () => {
    const r = validateRentForm({ ...petition, location: `8004 ${"x".repeat(101)}` }, { petition: true });
    expect(r.ok ? null : r.errors.location).toBe("Bitte gib einen kürzeren Ortsnamen an.");
  });
});

describe("prefill via URL fragment", () => {
  it("round-trips rooms and net rent and omits empty fields", () => {
    const hash = prefillHash({ rooms: "3,5", netRent: "" });
    expect(hash).toBe("#zimmer=3%2C5");
    expect(readPrefill(hash)).toStrictEqual({ rooms: "3,5" });
  });
  it("caps every value at 100 characters and ignores an empty fragment", () => {
    expect(readPrefill(`#miete=${"1".repeat(500)}`).netRent).toHaveLength(100);
    expect(readPrefill("")).toStrictEqual({});
    expect(prefillHash({ rooms: " ", netRent: "" })).toBe("");
  });
});

describe("validateRentForm – living area", () => {
  it("is optional and left out when empty", () => {
    const r = validateRentForm({ ...demo, area: "  " });
    expect(r.ok && "area" in r.rent).toBe(false);
  });
  it("reads whole and decimal square metres, with or without «m²»", () => {
    for (const [input, area] of [["78", 78], ["78,5 m²", 79], ["64m2", 64]] as const)
      expect(validateRentForm({ ...demo, area: input })).toMatchObject({ ok: true, rent: { area } });
  });
  it("explains what is wrong", () => {
    const err = (area: string) => {
      const r = validateRentForm({ ...demo, area });
      return r.ok ? null : r.errors.area;
    };
    expect(err("gross")).toBe("Bitte gib die Wohnfläche in m² an, z. B. 78.");
    expect(err("4")).toBe("Bitte prüfe die Wohnfläche – wir rechnen mit 10 bis 400 m².");
    expect(err("4000")).toBe("Bitte prüfe die Wohnfläche – wir rechnen mit 10 bis 400 m².");
  });
});

describe("stepRooms", () => {
  it("starts at a typical flat and steps in half rooms", () => {
    expect(stepRooms("", 1)).toBe("3.5");
    expect(stepRooms("", -1)).toBe("3");
    expect(stepRooms("3,5", 1)).toBe("4");
    expect(stepRooms("4.5", 1)).toBe("5+");
  });
  it("stops at 1 and 5+", () => {
    expect(stepRooms("5+", 1)).toBe("5+");
    expect(stepRooms("1", -1)).toBe("1");
  });
});

describe("summarise", () => {
  const v = { ...demo, area: "85" };
  it("shows each value the way the closed card reads it", () => {
    expect(summarise("rooms", v)).toBe("3.5 Zimmer");
    expect(summarise("rooms", { ...v, rooms: "1" })).toBe("1 Zimmer");
    expect(summarise("netRent", { ...v, netRent: "2150" })).toBe("CHF 2'150");
    expect(summarise("area", v)).toBe("85 m²");
    expect(summarise("handover", v)).toBe("01.11.2026");
    expect(summarise("handover", v, true)).toBe("01.11.2026 · Neubau");
  });
  it("is null for an empty field and keeps text it cannot read", () => {
    expect(summarise("area", { ...v, area: "" })).toBeNull();
    expect(summarise("handover", { ...v, handover: "" })).toBeNull();
    expect(summarise("handover", { ...v, handover: "" }, true)).toBe("Neubau");
    expect(summarise("netRent", { ...v, netRent: "viel" })).toBe("viel");
  });
});
