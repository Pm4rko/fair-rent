import { formatDateCh, type IsoDate } from "../date";
import { formatChf } from "../money";
import type { IncreaseCheck, IncreaseInput } from "./check";

const chf = formatChf; // already "CHF 2'000"

/**
 * Void increase: a letter to the landlord saying the old rent stays. Otherwise: the challenge (Anfechtung) to the
 * Schlichtungsbehörde, filed within 30 days (Art. 270b OR). Name and addresses stay placeholders for the tenant.
 */
export function buildIncreaseLetter(i: IncreaseInput, c: IncreaseCheck, today: IsoDate) {
  const facts = `Mit Mitteilung, die ich am ${formatDateCh(i.received)} erhalten habe, soll der Nettomietzins ab dem ${formatDateCh(i.effective)} von ${chf(i.oldRent)} auf ${chf(i.newRent)} steigen (+ ${c.increasePct} %).`;
  const reasons = c.findings.filter((f) => f.status === "problem").map((f) => `- ${f.title}: ${f.text}`);
  if (c.verdict === "nichtig")
    return {
      to: "[Name und Adresse der Vermieterin oder Verwaltung]",
      subject: "Mietzinserhöhung: nichtig (Art. 269d Abs. 2 OR)",
      body: [
        "Sehr geehrte Damen und Herren",
        facts,
        `Die Erhöhung ist nichtig, weil sie die Formvorschriften nicht erfüllt:\n${reasons.join("\n")}`,
        `Ich bezahle deshalb weiterhin den bisherigen Nettomietzins von ${chf(i.oldRent)}.`,
        "Freundliche Grüsse\n[Dein Name]",
      ].join("\n\n"),
      dateLine: `[Ort], ${formatDateCh(today)}`,
    };
  return {
    to: "Schlichtungsbehörde in Mietsachen am Ort der Wohnung",
    subject: "Anfechtung einer Mietzinserhöhung (Art. 270b OR)",
    body: [
      "Sehr geehrte Damen und Herren",
      `Ich fechte die Mietzinserhöhung für meine Wohnung an der [Adresse der Wohnung] an. ${facts}`,
      reasons.length ? `Die Erhöhung halte ich aus diesen Gründen für missbräuchlich:\n${reasons.join("\n")}` : "Ich halte die Erhöhung für missbräuchlich.",
      "Ich beantrage, die Erhöhung als missbräuchlich festzustellen und aufzuheben.",
      "Beilagen: Mietvertrag, Mitteilung der Mietzinserhöhung (amtliches Formular)",
      "Freundliche Grüsse\n[Dein Name]",
    ].join("\n\n"),
    dateLine: `[Ort], ${formatDateCh(today)}`,
  };
}
