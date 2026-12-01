import { describe, expect, it } from "vitest";
import { buildPetition, type PetitionInput } from "./petition";

const demo: PetitionInput = {
  plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, previousRent: 1890,
  handover: "2026-11-01", today: "2026-11-09",
};

describe("buildPetition", () => {
  it("demo", () => {
    const p = buildPetition(demo);
    expect(p.authority).toContain("Bezirks Zürich");
    expect(p.subject).toBe("Anfechtung des Anfangsmietzinses (Art. 270 OR)");
    expect(p.dateLine).toBe("Zürich, 9. November 2026");
    for (const s of ["CHF 2'150.–", "CHF 1'890.–", "CHF 260.–", "13.8 %", "1. November 2026", "[Dein Name]", "[Deine Adresse]"])
      expect(p.body).toContain(s);
  });
  it("other authority", () =>
    expect(buildPetition({ ...demo, plz: "3011" }).authority).toContain("am Ort der Wohnung"));
  it("no previous rent", () =>
    expect(buildPetition({ ...demo, previousRent: null }).body).not.toContain("Vormieter"));
  it("name and address", () => {
    const b = buildPetition({ ...demo, name: "Max Muster", address: "Seestrasse 1" }).body;
    expect(b).toContain("Max Muster");
    expect(b).not.toContain("[Dein Name]");
  });
  it("previous rent 0", () =>
    expect(buildPetition({ ...demo, previousRent: 0 }).body).not.toContain("Vormieter"));
  it("hardship adds the Art. 270 Abs. 1 lit. a sentence only when true", () => {
    expect(buildPetition({ ...demo, hardship: true }).body).toContain("Art. 270 Abs. 1 lit. a OR");
    expect(buildPetition({ ...demo, hardship: false }).body).not.toContain("lit. a");
    expect(buildPetition(demo).body).not.toContain("lit. a");
  });
  it("previous rent higher: no increase claim", () => {
    const b = buildPetition({ ...demo, previousRent: 2200 }).body;
    expect(b).not.toContain("erh\u00f6ht");
    expect(b).not.toContain("CHF -");
  });
});
