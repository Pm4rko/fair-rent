import { describe, expect, it } from "vitest";
import { articles, getArticle } from "./articles";

describe("articles", () => {
  it("has unique slugs", () => {
    const slugs = articles.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every live article at least 2 sections and 1 law entry", () => {
    const live = articles.filter((a) => a.status === "live");
    expect(live.map((a) => a.slug)).toEqual(["anfangsmiete", "depot"]);
    for (const a of live) {
      expect(a.sections.length, a.slug).toBeGreaterThanOrEqual(2);
      expect(a.law.length, a.slug).toBeGreaterThanOrEqual(1);
    }
  });

  it("marks the remaining topics as bald", () => {
    const bald = articles.filter((a) => a.status === "bald").map((a) => a.slug);
    expect(bald).toEqual(["nebenkosten", "maengel", "kuendigung", "auszug"]);
  });

  it("links the Anfangsmiete article to the challenge flow", () => {
    expect(getArticle("anfangsmiete")?.cta?.href).toBe("/anfechtung");
    expect(getArticle("xyz")).toBeUndefined();
  });

  it("never overstates the deposit claim (gross rent, not net)", () => {
    const text = JSON.stringify(getArticle("depot"));
    expect(text).toContain("Gemeint sind drei Monatsmieten – in der Praxis meist inklusive Nebenkosten.");
    expect(text).not.toContain("Nettomiete");
  });

  it("uses Swiss spelling (no «ß») in every text", () => {
    const text = JSON.stringify(articles.map((a) => ({ ...a, icon: undefined })));
    expect(text).not.toContain("ß");
  });
});
