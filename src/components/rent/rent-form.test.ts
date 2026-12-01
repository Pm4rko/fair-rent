import { describe, it, expect } from "vitest";
import { prefillHash, readPrefill, validateRentForm } from "./rent-form";

const demo = { location: "8004 Zürich", rooms: "3.5", netRent: "2'150", handover: "2026-11-01" };

describe("validateRentForm", () => {
  it("accepts the demo input", () => {
    expect(validateRentForm(demo)).toEqual({
      ok: true,
      rent: { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: "2026-11-01" },
    });
  });

  it("requires a PLZ", () => {
    const r = validateRentForm({ ...demo, location: "Zürich" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.location).toBe("Bitte gib eine PLZ an, z. B. 8004.");
  });

  it("rejects a net rent with letters", () => {
    const r = validateRentForm({ ...demo, netRent: "abc" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.netRent).toBe("Bitte gib die Nettomiete in Franken an, z. B. 2'150.");
  });

  it("treats an empty handover as null", () => {
    const r = validateRentForm({ ...demo, handover: "" });
    expect(r.ok && r.rent.handover).toBeNull();
  });

  it("fills in Zürich for a bare 80xx PLZ and keeps other places", () => {
    const a = validateRentForm({ ...demo, location: "8004" });
    const b = validateRentForm({ ...demo, location: "3011 Bern" });
    expect(a.ok && a.rent.place).toBe("Zürich");
    expect(b.ok && b.rent).toMatchObject({ plz: "3011", place: "Bern" });
  });

  it("accepts rooms in 0.5 steps, a comma and 5+", () => {
    expect(validateRentForm({ ...demo, rooms: "4,5" })).toMatchObject({ ok: true, rent: { rooms: 4.5 } });
    expect(validateRentForm({ ...demo, rooms: "5+" })).toMatchObject({ ok: true, rent: { rooms: 5.5 } });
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

  it("accepts 5.5 typed as a number (mini-form round-trip of 5+)", () => {
    expect(validateRentForm({ ...demo, rooms: "5.5" })).toMatchObject({ ok: true, rent: { rooms: 5.5 } });
  });

  it("for the petition (challenge mini-form) requires handover and place", () => {
    const r = validateRentForm({ ...demo, handover: "", location: "3011" }, { petition: true });
    expect(r.ok ? null : r.errors).toEqual({
      handover: "Bitte gib das Datum der Übergabe an.",
      location: "Bitte gib PLZ und Ort an, z. B. 8004 Zürich.",
    });
    expect(validateRentForm({ ...demo, location: "8004" }, { petition: true }).ok).toBe(true);
    expect(validateRentForm({ ...demo, location: "3011" }).ok).toBe(true);
  });

  it("rejects an invalid handover date and reports all errors at once", () => {
    const r = validateRentForm({ location: "", rooms: "", netRent: "", handover: "2026-13-01" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["handover", "location", "netRent", "rooms"]);
  });
});

describe("prefill via URL fragment", () => {
  it("round-trips the start page input and omits empty fields", () => {
    const hash = prefillHash({ location: "8004 Zürich", rooms: "3,5", netRent: "" });
    expect(hash).toBe("#ort=8004+Z%C3%BCrich&zimmer=3%2C5");
    // Missing keys must be absent (not undefined): the form spreads the result over its empty values.
    expect(readPrefill(hash)).toStrictEqual({ location: "8004 Zürich", rooms: "3,5" });
  });
  it("caps every value at 100 characters and ignores an empty fragment", () => {
    expect(readPrefill(`#ort=${"a".repeat(500)}`).location).toHaveLength(100);
    expect(readPrefill("")).toStrictEqual({});
    expect(prefillHash({ location: " ", rooms: "", netRent: "" })).toBe("");
  });
});

describe("limits shared with the flow loader", () => {
  it("rejects a place longer than 100 characters", () => {
    const r = validateRentForm({ ...demo, location: `8004 ${"x".repeat(101)}` });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.location).toBe("Bitte gib einen kürzeren Ortsnamen an.");
  });
});
