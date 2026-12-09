import type { Clause } from "./types";

/** «Ziff. 5», «5.», «6.2» and «§ 9» as they read in a letter; «–» (no paragraph found) gives nothing. */
export function clauseRef(paragraph: string): string {
  const p = paragraph.trim().replace(/\.$/, "");
  if (/^§/.test(p)) return p;
  const n = p.replace(/^(Ziff(er|\.)?|Art\.?|Nr\.?)\s*/i, "");
  return /^\d/.test(n) ? `Ziffer ${n}` : "";
}

/** Only clauses the check calls clearly against the law, with a verified article, go into the letter;
 *  «prüfen» is uncertain and stays out, so the letter never claims more than the check found. */
export const inLetter = (c: Clause): boolean => c.status === "auffaellig" && (!!c.letterPoint || !!c.law);

function point(c: Clause, n: number): string {
  const ref = [clauseRef(c.paragraph), c.title].filter(Boolean).join(" ");
  const quote = c.text.trim() ? `\n«${c.text.trim()}»` : "";
  const body = c.letterPoint ?? `Diese Bestimmung widerspricht meiner Ansicht nach ${c.law!.article}. Bitte bestätigen Sie mir, dass sie nicht angewendet wird.`;
  return `${n}. ${ref}${quote}\n${body}`;
}

/** One letter to the landlord covering every clearly flagged clause, in contract order; null when there is none. */
export function contractLetter(clauses: Clause[]): string | null {
  const flagged = clauses.filter(inLetter);
  if (!flagged.length) return null;
  const one = flagged.length === 1;
  return [
    "[Dein Name]\n[Deine Adresse]",
    "[Name und Adresse der Vermieterin]",
    "[Ort], [Datum]",
    "Mietvertrag für [Adresse der Wohnung]",
    "Sehr geehrte Damen und Herren",
    `Ich habe unseren Mietvertrag geprüft. ${one ? "Die folgende Bestimmung steht" : "Die folgenden Bestimmungen stehen"} meiner Ansicht nach im Widerspruch zum Mietrecht:`,
    ...flagged.map((c, i) => point(c, i + 1)),
    `Bitte bestätigen Sie mir bis [Datum] schriftlich, wie Sie ${one ? "diesen Punkt" : "diese Punkte"} anpassen.`,
    "Freundliche Grüsse\n[Dein Name]",
  ].join("\n\n");
}
