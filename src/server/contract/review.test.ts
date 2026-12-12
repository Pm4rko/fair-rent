import { describe, expect, it } from "vitest";
import { documentKind, toClauses } from "./review";

describe("documentKind", () => {
  it("passes known kinds and treats a missing or unknown one as a lease", () => {
    expect(documentKind({ document: "mietzinserhoehung" })).toBe("mietzinserhoehung");
    expect(documentKind({ document: "anderes" })).toBe("anderes");
    expect(documentKind({ document: "kündigung" })).toBe("mietvertrag");
    expect(documentKind(null)).toBe("mietvertrag");
  });
});

const clause = (o: object) => ({ paragraph: "§ 6", title: "Sicherheitsleistung", quote: "Depot CHF 9'000", status: "ok", headline: "", explanation: "Das Depot ist hinterlegt.", article: null, articleSummary: null, action: null, ...o });

describe("toClauses", () => {
  it("keeps verified citations and drops invented ones", () => {
    const [a, b] = toClauses({ facts: {}, clauses: [clause({ status: "auffaellig", article: "Art. 257e Abs. 2 OR" }), clause({ status: "auffaellig", article: "Art. 999z OR" })] });
    expect(a).toMatchObject({ status: "auffaellig", law: { article: "Art. 257e Abs. 2 OR" } });
    expect(b.status).toBe("pruefen");
    expect(b.law).toBeUndefined();
    expect(b.explanation).toContain("nicht bestätigen");
  });

  it("flags a deposit above three gross rents even when the model missed it", () => {
    const [c] = toClauses({ facts: { netRent: 2000, extraCosts: 200, deposit: 9000 }, clauses: [clause({})] });
    expect(c.status).toBe("auffaellig");
    expect(c.explanation).toContain("höher als drei Monatsmieten (CHF 6'600)");
  });

  it("downgrades a deposit verdict the control does not share, and adds a missing deposit clause", () => {
    const [c] = toClauses({ facts: { netRent: 2000, extraCosts: 200, deposit: 6000 }, clauses: [clause({ status: "auffaellig", article: "Art. 257e OR" })] });
    expect(c.status).toBe("pruefen");
    expect(c.explanation).toContain("Beratungsstelle");
    const added = toClauses({ facts: { netRent: 1000, extraCosts: null, deposit: 5000 }, clauses: [] });
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ title: "Depot", status: "auffaellig" });
  });

  it("gives a too high deposit its letter point with the amounts from the control", () => {
    const [c] = toClauses({ facts: { netRent: 1600, extraCosts: 200, deposit: 7200 }, clauses: [clause({ status: "auffaellig", article: "Art. 257e Abs. 2 OR" })] });
    expect(c.letterPoint).toContain("also CHF 5'400.–");
    expect(c.letterPoint).toContain("Betrag von CHF 1'800.– zurück");
    expect(toClauses({ facts: { netRent: 1600, extraCosts: 200, deposit: 5400 }, clauses: [clause({})] })[0].letterPoint).toBeUndefined();
  });

  it("keeps «auffällig» only with a confirmed article and a quote found in the contract", () => {
    const source = "§ 6 Sicherheitsleistung\nDepot CHF\n9'000, zahlbar bei Einzug.";
    const [ok, noArt, madeUp] = toClauses(
      { facts: {}, clauses: [clause({ status: "auffaellig", article: "Art. 257e Abs. 2 OR" }), clause({ status: "auffaellig" }), clause({ status: "auffaellig", article: "Art. 257e Abs. 2 OR", quote: "Depot CHF 12'000" })] },
      source,
    );
    expect(ok.status).toBe("auffaellig");
    expect(noArt.status).toBe("pruefen");
    expect(madeUp.status).toBe("pruefen");
    expect(madeUp.explanation).toContain("nicht wörtlich gefunden");
  });

  it("survives garbage", () => {
    expect(toClauses(null)).toEqual([]);
    expect(toClauses({ clauses: [{ status: "kaputt" }] })[0].status).toBe("pruefen");
  });
});
