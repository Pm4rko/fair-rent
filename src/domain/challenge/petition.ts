import type { IsoDate } from "../date";
import { formatChfDash as chf } from "../money";
import { assessChallenge } from "./assess";
import { summariseComparables, type Comparable } from "./comparables";

export type PetitionInput = {
  plz: string;
  place: string;
  rooms: number;
  netRent: number;
  area?: number | null;
  previousRent: number | null;
  handover: IsoDate;
  today: IsoDate;
  hardship?: boolean | null;
  name?: string;
  address?: string;
  /** Flats entered as proof; only those that pass the comparison checks go into the letter. */
  comparables?: Comparable[];
  builtYear?: number | null;
};

const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const longDate = (d: IsoDate) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${day}. ${MONTHS[m - 1]} ${y}`;
};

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
  // Listed only when they speak for the tenant: usable flats that are cheaper on average.
  const cmp = summariseComparables(p.comparables ?? [], { plz: p.plz, rooms: p.rooms, netRent: p.netRent, area: p.area, builtYear: p.builtYear });
  const useCmp = cmp.usable.length > 0 && cmp.diffPct !== null && cmp.diffPct > 0;
  const cmpText = useCmp
    ? [
        `Zum Vergleich nenne ich ${cmp.usable.length === 1 ? "eine Wohnung" : `${cmp.usable.length} Wohnungen`} am selben Ort mit gleicher Zimmerzahl und ähnlicher Fläche, Ausstattung, Zustand und Bauperiode (Art. 11 VMWG):`,
        ...cmp.usable.map((c) => `– ${c.address}, ${c.plz}: ${c.rooms === 5.5 ? "5+" : c.rooms} Zimmer${c.area ? `, ${c.area} m²` : ""}${c.builtYear ? `, Baujahr ${c.builtYear}` : ""}, Nettomietzins ${chf(c.netRent)}`),
        `Ihr durchschnittlicher Nettomietzins beträgt ${chf(cmp.avg!)}. Mein Mietzins liegt ${cmp.diffPct} % darüber.`,
      ].join("\n")
    : "";
  const body = [
    "Sehr geehrte Damen und Herren",
    `Ich fechte den Anfangsmietzins für meine ${p.rooms}-Zimmer-Wohnung an der ${address}, ${p.plz} ${p.place}, an. Das Mietverhältnis hat am ${longDate(p.handover)} begonnen; die Frist von 30 Tagen ist eingehalten.`,
    rent + prevText + hardship,
    ...(cmpText ? [cmpText] : []),
    "Ich beantrage, den Anfangsmietzins als missbräuchlich festzustellen und angemessen herabzusetzen.",
    `Beilagen: Mietvertrag, amtliches Formular zur Mitteilung des Anfangsmietzinses${useCmp ? ", Unterlagen zu den Vergleichswohnungen" : ""}`,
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
