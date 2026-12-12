import { readFileSync } from "node:fs";
import { extractText, getDocumentProxy } from "unpdf";
import { describe, expect, it } from "vitest";
import { splitClauses } from "./split";

describe("splitClauses", () => {
  it("splits the sample contract at its numbers and skips floors, key counts and dates", async () => {
    const pdf = await getDocumentProxy(new Uint8Array(readFileSync("public/beispielvertrag.pdf")));
    const p = splitClauses((await extractText(pdf, { mergePages: true })).text)!;
    const at = (z: string) => p.find((c) => c.paragraph === `Ziff. ${z}`)!;
    expect(p.map((c) => c.paragraph.slice(6))).toEqual(["1.1", "1.2", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "3.1", "3.2", "3.3", "3.4", "4.1", "4.2", "4.3", "5", "6.1", "6.2", "6.3", "6.4", "6.5", "6.6", "7"]);
    expect(at("2.2").text).toContain("2. Obergeschoss links");
    expect(at("3.4")).toEqual({ paragraph: "Ziff. 3.4", title: "Kündigungstermine", text: "X auf jedes Monatsende, ausgen. auf den 31. Dezember\nauf Ende" });
    expect(at("5").text).toContain("vier Monatsmieten (Fr. 7'200.–). Das Depot wird auf\neinem Sparkonto");
    expect(at("6.2")).toMatchObject({ title: "Kleiner Unterhalt", text: "Reparaturen bis Fr. 500.– pro Fall gehen zulasten des Mieters." });
  });

  it("prefers § headings over numbered list items, also with the title on its own line", () => {
    const p = splitClauses("Vertrag vom\n1. Oktober 2026\n§ 1\nMietobjekt\n3-Zimmer-Wohnung\n§ 2 Mietzins\n1. Netto CHF 1500\n2. Akonto CHF 200\n§ 3 Depot\nCHF 4500")!;
    expect(p).toEqual([
      { paragraph: "§ 1", title: "Mietobjekt", text: "3-Zimmer-Wohnung" },
      { paragraph: "§ 2", title: "Mietzins", text: "1. Netto CHF 1500\n2. Akonto CHF 200" },
      { paragraph: "§ 3", title: "Depot", text: "CHF 4500" },
    ]);
  });

  it("gives up on text without a numbering, so the AI splits", () => {
    expect(splitClauses("Mietvertrag\nDie Miete beträgt CHF 1500.\nDas Depot beträgt CHF 4500.")).toBeNull();
  });
});
