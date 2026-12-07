import { addDays, daysBetween, isWeekend, type IsoDate } from "../date";

export type DeadlineInfo = {
  status: "not-started" | "running" | "expired";
  deadline: IsoDate;
  daysLeft: number;
  /** The 30th day when it fell on a weekend or holiday and the deadline moved to the next working day; else null. */
  movedFrom: IsoDate | null;
};

export const daysLeftText = (n: number) => (n === 0 ? "heute letzter Tag" : `noch ${n} ${n === 1 ? "Tag" : "Tage"}`);

export const MOVED_HINT =
  "Der 30. Tag ist ein Samstag, Sonntag oder Feiertag, darum gilt der nächste Werktag (Art. 142 ZPO). Massgebend ist der Poststempel. Kantonale Feiertage rechnen wir nicht ein.";

/** Easter Sunday (Gregorian calendar, anonymous algorithm). */
function easter(year: number): IsoDate {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Only the holidays every canton recognises (BJ: Neujahr, Auffahrt, Weihnachten; Bund: 1. August). Cantonal ones are
 * left out on purpose: counting a holiday that does not apply would show a deadline that is too late.
 */
export function isNationalHoliday(d: IsoDate): boolean {
  const md = d.slice(5);
  return md === "01-01" || md === "08-01" || md === "12-25" || d === addDays(easter(Number(d.slice(0, 4))), 39);
}

/** 30 days from the day after `start`; an end on a Saturday, Sunday or holiday moves to the next working day (Art. 142 Abs. 3 ZPO). */
export function thirtyDayDeadline(start: IsoDate): { deadline: IsoDate; movedFrom: IsoDate | null } {
  const nominal = addDays(start, 30);
  let d = nominal;
  while (isWeekend(d) || isNationalHoliday(d)) d = addDays(d, 1);
  return { deadline: d, movedFrom: d === nominal ? null : nominal };
}

/** Art. 270 Abs. 1 OR: 30 Tage ab Übernahme. */
export function computeChallengeDeadline(handover: IsoDate, today: IsoDate): DeadlineInfo {
  const { deadline, movedFrom } = thirtyDayDeadline(handover);
  const left = daysBetween(today, deadline);
  return {
    status: today < handover ? "not-started" : left < 0 ? "expired" : "running",
    deadline,
    daysLeft: Math.max(0, left),
    movedFrom,
  };
}
