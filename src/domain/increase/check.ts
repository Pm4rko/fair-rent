import { addDays, daysBetween, type IsoDate } from "../date";
import { thirtyDayDeadline } from "../deadline/deadline";

/** Hypothekarischer Referenzzinssatz des BWO. Update when the BWO publishes a new rate (quarterly). */
export const REFERENCE_RATE = { rate: 1.25, since: "2025-09-02" }; // bwo.admin.ch/de/referenzzinssatz, unchanged on 01.12.2026

export type IncreaseReason = "referenzzins" | "teuerung" | "kosten" | "investition" | "andere" | "keine";
export type YesNo = "ja" | "nein" | "unklar";

export type IncreaseInput = {
  received: IsoDate; // day the notice arrived
  effective: IsoDate; // day the new rent should apply from
  oldRent: number;
  newRent: number;
  officialForm: YesNo;
  reason: IncreaseReason;
  contractRate: number | null; // reference rate the current rent is based on (Mietvertrag or last adjustment)
};

/** `voids`: this problem makes the increase void (nichtig), not just open to challenge. */
export type Finding = { status: "ok" | "problem" | "unklar"; title: string; text: string; law: string[]; voids?: boolean };

export type IncreaseCheck = {
  increaseChf: number;
  increasePct: number;
  deadline: IsoDate;
  /** The 30th day when it fell on a weekend or holiday (see thirtyDayDeadline); else null. */
  movedFrom: IsoDate | null;
  daysLeft: number;
  expired: boolean;
  /** nichtig: form or reason missing, the old rent stays; anfechtbar: something else speaks against it. */
  verdict: "nichtig" | "anfechtbar" | "unklar" | "unauffaellig";
  findings: Finding[];
};

const addMonths = (d: IsoDate, n: number): IsoDate => {
  const [y, m, day] = d.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, day));
  return t.toISOString().slice(0, 10);
};

/** Per 0.25 points of reference rate, below 5 %: up to 3 % more rent (Art. 13 Abs. 1 VMWG). */
export const allowedByRate = (from: number, to: number) => Math.round(((to - from) / 0.25) * 3 * 10) / 10;

export function checkIncrease(i: IncreaseInput, today: IsoDate): IncreaseCheck {
  const increaseChf = Math.round((i.newRent - i.oldRent) * 100) / 100;
  const increasePct = Math.round((increaseChf / i.oldRent) * 1000) / 10;
  const { deadline, movedFrom } = thirtyDayDeadline(i.received); // Art. 270b Abs. 1 OR, next working day as for the initial rent
  const left = daysBetween(today, deadline);
  const findings: Finding[] = [];

  if (i.officialForm === "nein")
    findings.push({ status: "problem", title: "Ohne amtliches Formular", text: "Eine Erhöhung, die nicht auf dem amtlichen Formular mitgeteilt wird, ist nichtig. Du schuldest weiter die bisherige Miete.", law: ["Art. 269d OR"], voids: true });
  else if (i.officialForm === "unklar")
    findings.push({ status: "unklar", title: "Amtliches Formular prüfen", text: "Eine Erhöhung muss auf dem amtlichen Formular des Kantons kommen. Fehlt es, ist sie nichtig.", law: ["Art. 269d OR"] });
  else findings.push({ status: "ok", title: "Amtliches Formular", text: "Die Erhöhung kam auf dem amtlichen Formular.", law: ["Art. 269d OR"] });

  if (i.reason === "keine")
    findings.push({ status: "problem", title: "Ohne Begründung", text: "Eine Erhöhung ohne Begründung ist nichtig. Du schuldest weiter die bisherige Miete.", law: ["Art. 269d OR", "Art. 19 VMWG"], voids: true });
  else if (i.reason === "andere")
    findings.push({ status: "unklar", title: "Begründung prüfen", text: "Die Begründung muss klar sein. Lass sie von einer Beratungsstelle anschauen, wenn du sie nicht verstehst.", law: ["Art. 269d OR", "Art. 19 VMWG"] });

  // Simplified: three months' notice for flats (Art. 266c OR); the contract's notice dates are not checked.
  const earliest = addMonths(addDays(i.received, 10), 3);
  if (i.effective < earliest)
    findings.push({ status: "problem", title: "Zu kurzfristig", text: `Die Mitteilung muss mindestens 10 Tage vor Beginn der Kündigungsfrist ankommen. Mit 3 Monaten Kündigungsfrist gilt die Erhöhung frühestens ab dem ${earliest.split("-").reverse().join(".")} (genauer: auf den nächsten Kündigungstermin danach).`, law: ["Art. 269d OR", "Art. 266c OR"] });
  else findings.push({ status: "ok", title: "Rechtzeitig mitgeteilt", text: "Zwischen Mitteilung und neuer Miete liegen mindestens 3 Monate und 10 Tage.", law: ["Art. 269d OR"] });

  if (i.reason === "referenzzins") {
    const now = REFERENCE_RATE.rate;
    if (i.contractRate === null)
      findings.push({ status: "unklar", title: "Referenzzinssatz aus dem Vertrag fehlt", text: `Der Referenzzinssatz liegt heute bei ${now.toFixed(2)} %. Auf welchem Satz deine Miete beruht, steht im Mietvertrag oder in der letzten Mietzinsanpassung.`, law: ["Art. 13 VMWG"] });
    else if (now <= i.contractRate)
      findings.push({ status: "problem", title: "Referenzzinssatz nicht gestiegen", text: `Deine Miete beruht auf ${i.contractRate.toFixed(2)} %, heute gilt ${now.toFixed(2)} %. Damit lässt sich keine Erhöhung begründen.`, law: ["Art. 13 VMWG"] });
    else {
      const max = allowedByRate(i.contractRate, now);
      findings.push(
        increasePct > max
          ? { status: "problem", title: "Mehr als der Referenzzinssatz erlaubt", text: `Von ${i.contractRate.toFixed(2)} % auf ${now.toFixed(2)} % erlaubt rund ${max} % mehr Miete. Verlangt werden ${increasePct} %.`, law: ["Art. 13 VMWG"] }
          : { status: "ok", title: "Im Rahmen des Referenzzinssatzes", text: `Von ${i.contractRate.toFixed(2)} % auf ${now.toFixed(2)} % erlaubt rund ${max} % mehr Miete. Verlangt werden ${increasePct} %.`, law: ["Art. 13 VMWG"] },
      );
    }
  }

  const verdict = findings.some((f) => f.voids)
    ? "nichtig"
    : findings.some((f) => f.status === "problem")
      ? "anfechtbar"
      : findings.some((f) => f.status === "unklar")
        ? "unklar"
        : "unauffaellig";
  return { increaseChf, increasePct, deadline, movedFrom, daysLeft: Math.max(0, left), expired: left < 0, verdict, findings };
}
