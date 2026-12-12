import { describe, expect, it } from "vitest";
import { EXAMPLES } from "./examples";
import { findArticle, isMandatory, lawFor } from "./law";

describe("law", () => {
  it("knows which articles are mandatory", () => {
    expect(isMandatory(findArticle("Art. 257e Abs. 2 OR")!)).toBe(true);
    expect(isMandatory(findArticle("Art. 273c OR")!)).toBe(true);
    expect(isMandatory(findArticle("Art. 257c OR")!)).toBe(false);
  });

  it("routes a batch only to the articles its topics need", () => {
    const law = lawFor(["Sicherheitsleistung\nDepot von vier Monatsmieten"]);
    expect(law).toContain("Art. 257e OR");
    expect(law).not.toContain("Art. 269d OR");
    expect(law.length).toBeLessThan(10_000);
  });

  it("calibration examples agree with the mandatory list: a worse clause with no missing fact comes out «auffällig»", () => {
    for (const e of EXAMPLES) {
      const art = e.article ? findArticle(e.article) : undefined;
      if (e.article) expect(art, e.article).toBeDefined();
      if (e.vergleich === "schlechter" && !e.fehlendeTatsache) expect(isMandatory(art!), e.clause).toBe(true);
    }
  });
});
