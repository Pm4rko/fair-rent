import { describe, expect, it } from "vitest";
import { decide, documentKind, inSource, toClauses, type CheckedPiece, type Judgment } from "./review";

describe("documentKind", () => {
  it("passes known kinds and treats a missing or unknown one as a lease", () => {
    expect(documentKind({ document: "mietzinserhoehung" })).toBe("mietzinserhoehung");
    expect(documentKind({ document: "anderes" })).toBe("anderes");
    expect(documentKind({ document: "kündigung" })).toBe("mietvertrag");
    expect(documentKind(null)).toBe("mietvertrag");
  });
});

const piece = (o: Partial<CheckedPiece> = {}): CheckedPiece => ({ id: "k1", paragraph: "Ziff. 5", title: "Sicherheitsleistung", text: "Depot CHF 9'000", verified: true, ...o });
const worse = (o: Judgment = {}): Judgment => ({ id: "k1", article: "Art. 257e Abs. 2 OR", vergleich: "schlechter", fehlendeTatsache: null, headline: "Depot zu hoch", explanation: "Mehr als erlaubt.", articleSummary: null, action: "Schreib der Vermieterin.", ...o });

describe("decide", () => {
  it("is «auffällig» only when worse than a confirmed, mandatory article with no fact missing", () => {
    expect(decide(piece(), worse())).toMatchObject({ status: "auffaellig", text: "Depot CHF 9'000", law: { article: "Art. 257e Abs. 2 OR" } });
  });

  it("is ok when the clause gives the same or more rights (more notice dates than Art. 266c OR)", () => {
    const c = decide(piece({ title: "Kündigungstermine" }), worse({ article: "Art. 266c OR", vergleich: "besser", explanation: null, action: null }));
    expect(c.status).toBe("ok");
    expect(c.explanation ?? c.action).toBeUndefined();
  });

  it("is ok when worse than a non-mandatory article: a permitted deviation", () => {
    const c = decide(piece(), worse({ article: "Art. 257c OR" }));
    expect(c).toMatchObject({ status: "ok", headline: "Weicht vom Gesetz ab, das ist hier aber erlaubt." });
    expect(c.explanation).toBeUndefined();
  });

  it("is «prüfen» only with a named missing fact, or an article that does not exist", () => {
    const fact = decide(piece(), worse({ article: "Art. 269b OR", fehlendeTatsache: "Ob der Vertrag für mindestens fünf Jahre abgeschlossen ist" }));
    expect(fact.status).toBe("pruefen");
    expect(fact.explanation).toContain("Entscheidend ist, ob der Vertrag für mindestens fünf Jahre abgeschlossen ist.");
    const invented = decide(piece(), worse({ article: "Art. 999z OR" }));
    expect(invented).toMatchObject({ status: "pruefen", law: undefined });
    expect(invented.explanation).toContain("nicht bestätigen");
  });

  it("reads «null» as no article and takes the first existing one of two", () => {
    expect(decide(piece(), worse({ article: "null", vergleich: "nicht_geregelt" })).law).toBeUndefined();
    expect(decide(piece(), worse({ article: "Art. 257b Abs. 1 OR und Art. 6 VMWG" })).law?.article).toBe("Art. 257b Abs. 1 OR");
    expect(decide(piece(), worse({ article: "Art. 999 OR, Art. 6 VMWG" })).law?.article).toBe("Art. 6 VMWG");
  });

  it("never marks text the AI split but we could not find in the contract", () => {
    expect(decide(piece({ verified: false }), worse()).status).toBe("pruefen");
  });

  it("keeps a clause without verdict visible as «prüfen»", () => {
    expect(decide(piece(), undefined)).toMatchObject({ status: "pruefen", text: "Depot CHF 9'000" });
  });
});

describe("inSource", () => {
  const src = "6.2 Kleiner Unterhalt\nReparaturen bis Fr. 500.– pro\nFall gehen zulasten des Mieters.";
  it("finds quotes across line breaks and quotes shortened with «…»", () => {
    expect(inSource(src, "Reparaturen bis Fr. 500.– pro Fall")).toBe(true);
    expect(inSource(src, "Reparaturen bis … zulasten des Mieters")).toBe(true);
    expect(inSource(src, "Reparaturen bis Fr. 900.– pro Fall")).toBe(false);
    expect(inSource(src, "zulasten des Mieters … Reparaturen")).toBe(false); // pieces must be in order
  });
});

describe("toClauses", () => {
  it("returns every piece in order, whatever the model answered", () => {
    const cs = toClauses([piece(), piece({ id: "k2", paragraph: "Ziff. 6" })], [worse({ id: "k2" })], {});
    expect(cs.map((c) => [c.paragraph, c.status])).toEqual([["Ziff. 5", "pruefen"], ["Ziff. 6", "auffaellig"]]);
  });

  it("flags a deposit above three gross rents even when the model missed it", () => {
    const [c] = toClauses([piece()], [worse({ vergleich: "gleich" })], { netRent: 2000, extraCosts: 200, deposit: 9000 });
    expect(c.status).toBe("auffaellig");
    expect(c.explanation).toContain("höher als drei Monatsmieten (CHF 6'600)");
  });

  it("downgrades a deposit verdict the control does not share, and adds a missing deposit clause", () => {
    const [c] = toClauses([piece()], [worse({ article: "Art. 257e OR" })], { netRent: 2000, extraCosts: 200, deposit: 6000 });
    expect(c.status).toBe("pruefen");
    expect(c.explanation).toContain("Beratungsstelle");
    const added = toClauses([], [], { netRent: 1000, extraCosts: null, deposit: 5000 });
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ title: "Depot", status: "auffaellig" });
  });

  it("gives a too high deposit its letter point with the amounts from the control", () => {
    const [c] = toClauses([piece()], [worse()], { netRent: 1600, extraCosts: 200, deposit: 7200 });
    expect(c.letterPoint).toContain("also CHF 5'400.–");
    expect(c.letterPoint).toContain("Betrag von CHF 1'800.– zurück");
    expect(toClauses([piece()], [worse({ vergleich: "gleich" })], { netRent: 1600, extraCosts: 200, deposit: 5400 })[0].letterPoint).toBeUndefined();
  });

  it("survives garbage", () => {
    expect(toClauses([], [], null)).toEqual([]);
    expect(toClauses([piece()], [{ id: "k1", vergleich: "kaputt" }], undefined)[0].status).toBe("ok");
  });
});
