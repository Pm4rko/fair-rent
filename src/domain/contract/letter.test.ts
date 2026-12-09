import { expect, it } from "vitest";
import { sampleContract } from "@/services/sample-contract";
import { clauseRef, contractLetter } from "./letter";
import type { Clause } from "./types";

it("reads paragraph labels as they appear in a letter", () => {
  expect(clauseRef("Ziff. 6.2")).toBe("Ziffer 6.2");
  expect(clauseRef("5.")).toBe("Ziffer 5");
  expect(clauseRef("6.2")).toBe("Ziffer 6.2");
  expect(clauseRef("§ 9")).toBe("§ 9");
  expect(clauseRef("–")).toBe("");
});

it("puts every clearly flagged clause in one letter, deposit with its amounts, and leaves «prüfen» out", () => {
  const letter = contractLetter(sampleContract)!;
  expect(letter).toContain("Die folgenden Bestimmungen stehen meiner Ansicht nach im Widerspruch zum Mietrecht:");
  expect(letter).toContain("1. Ziffer 5 Sicherheitsleistung");
  expect(letter).toContain("Betrag von CHF 1'800.– zurück");
  expect(letter).toContain("2. Ziffer 6.2 Kleiner Unterhalt\n«Reparaturen bis Fr. 500.– pro Fall gehen zulasten des Mieters.»");
  expect(letter).toContain("widerspricht meiner Ansicht nach Art. 259 OR");
  expect(letter).not.toContain("Endreinigung"); // Ziff. 6.6 is «prüfen»
  expect(letter).toContain("wie Sie diese Punkte anpassen");
});

it("writes a single point in the singular and nothing without flagged clauses", () => {
  const c: Clause = { id: "a", paragraph: "6.3", title: "Untermiete", text: "Untermiete ist verboten.", status: "auffaellig", law: { article: "Art. 262 OR", text: "" } };
  expect(contractLetter([c])).toContain("Die folgende Bestimmung steht");
  expect(contractLetter([c])).toContain("wie Sie diesen Punkt anpassen");
  expect(contractLetter([{ ...c, status: "pruefen" }])).toBeNull();
  expect(contractLetter([{ ...c, law: undefined }])).toBeNull();
});
