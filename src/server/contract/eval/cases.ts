import type { ClauseStatus } from "@/domain/contract/types";

/**
 * The eval set: contracts with the right status per clause, by paragraph. Clauses not listed are not scored,
 * except that any «auffällig» outside `expect` counts as a false alarm.
 * Paths are relative to the project root. `images`: photos of the pages, in order (read by the vision model).
 * Sources of the verdicts: beispielvertrag = the team's prepared sample result (src/services/sample-contract.ts), Ziff. 6.6
 *   «auffällig» after the Mieterverband (Reinigungsfirma vertraglich nicht verpflichtend, Art. 267 OR; see docs/ki-testsatz.md);
 * fallen = the 6 traps of the model comparison (docs/ki-modellvergleich.md); sauber = clauses that only repeat the law.
 * shortcut: 3 of the planned 8–10 contracts; add a long one with AGB, photos and a real lease with verified answers.
 */
export const CASES: { name: string; file?: string; images?: string[]; expect: Record<string, ClauseStatus> }[] = [
  {
    name: "Beispielvertrag (PDF)",
    file: "public/beispielvertrag.pdf",
    expect: {
      "Ziff. 3.3": "ok",
      "Ziff. 3.4": "ok",
      "Ziff. 4.1": "ok",
      "Ziff. 4.2": "ok",
      "Ziff. 5": "auffaellig",
      "Ziff. 6.1": "ok",
      "Ziff. 6.2": "auffaellig",
      "Ziff. 6.3": "ok",
      "Ziff. 6.4": "ok",
      "Ziff. 6.5": "ok",
      "Ziff. 6.6": "auffaellig",
    },
  },
  {
    name: "Testvertrag mit 6 Fallen",
    file: "src/server/contract/eval/fallen.txt",
    expect: { "§ 1": "ok", "§ 2": "ok", "§ 3": "auffaellig", "§ 4": "ok", "§ 5": "auffaellig", "§ 6": "auffaellig", "§ 7": "auffaellig", "§ 8": "auffaellig", "§ 9": "auffaellig", "§ 10": "ok" },
  },
  {
    name: "Sauberer Vertrag",
    file: "src/server/contract/eval/sauber.txt",
    expect: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`§ ${i + 1}`, "ok" as const])),
  },
];
