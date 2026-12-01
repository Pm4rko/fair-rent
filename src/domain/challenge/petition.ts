import type { IsoDate } from "../date";
import { formatChf } from "../money";
import { assessChallenge } from "./assess";

export type PetitionInput = {
  plz: string;
  place: string;
  rooms: number;
  netRent: number;
  previousRent: number | null;
  handover: IsoDate;
  today: IsoDate;
  hardship?: boolean | null;
  name?: string;
  address?: string;
};

const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const longDate = (d: IsoDate) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${day}. ${MONTHS[m - 1]} ${y}`;
};
const chf = (v: number) => `${formatChf(v)}${Number.isInteger(v) ? ".–" : ""}`;

export function buildPetition(p: PetitionInput) {
  const name = p.name || "[Dein Name]";
  const address = p.address || "[Deine Adresse]";
  const a = assessChallenge({ netRent: p.netRent, previousRent: p.previousRent });
  const rent = `Der Nettomietzins beträgt ${chf(p.netRent)}.`;
  const prevText =
    a.increaseChf === null
      ? ""
      : ` Gemäss amtlichem Formular betrug der Mietzins des Vormieters ${chf(p.previousRent!)}.` +
        (a.increaseChf > 0 ? ` Die Vermieterschaft hat den Mietzins damit um ${chf(a.increaseChf)} (${a.increasePct} %) erhöht.` : "");
  const hardship = p.hardship
    ? " Ich habe mich wegen einer persönlichen oder familiären Notlage oder wegen des Wohnungsmangels am Ort gezwungen gesehen, den Mietvertrag abzuschliessen (Art. 270 Abs. 1 lit. a OR)."
    : "";
  const body = [
    "Sehr geehrte Damen und Herren",
    `Ich fechte den Anfangsmietzins für meine ${p.rooms}-Zimmer-Wohnung an der ${address}, ${p.plz} ${p.place}, an. Das Mietverhältnis hat am ${longDate(p.handover)} begonnen; die Frist von 30 Tagen ist eingehalten.`,
    rent + prevText + hardship,
    "Ich beantrage, den Anfangsmietzins als missbräuchlich festzustellen und angemessen herabzusetzen.",
    "Beilagen: Mietvertrag, amtliches Formular zur Mitteilung des Anfangsmietzinses",
    `Freundliche Grüsse\n${name}`,
  ].join("\n\n");
  return {
    authority: p.plz.startsWith("80")
      ? "Schlichtungsbehörde in Mietsachen des Bezirks Zürich"
      : "Schlichtungsbehörde in Mietsachen am Ort der Wohnung",
    subject: "Anfechtung des Anfangsmietzinses (Art. 270 OR)",
    dateLine: `${p.place}, ${longDate(p.today)}`,
    body,
  };
}
