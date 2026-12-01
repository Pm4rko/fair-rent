import { addDays, daysBetween, isWeekend, type IsoDate } from "../date";

export type DeadlineInfo = {
  status: "not-started" | "running" | "expired";
  deadline: IsoDate;
  daysLeft: number;
  endsOnWeekend: boolean;
};

export const daysLeftText = (n: number) => (n === 0 ? "heute letzter Tag" : `noch ${n} ${n === 1 ? "Tag" : "Tage"}`);

export const WEEKEND_HINT = "Das Fristende fällt auf ein Wochenende. Reiche sicherheitshalber vorher ein.";

/** Art. 270 Abs. 1 OR: 30 Tage ab Übernahme. Wochenende: Fristende wird nicht verschoben, nur gemeldet (vorsichtige Auslegung). */
export function computeChallengeDeadline(handover: IsoDate, today: IsoDate): DeadlineInfo {
  const deadline = addDays(handover, 30);
  const left = daysBetween(today, deadline);
  return {
    status: today < handover ? "not-started" : left < 0 ? "expired" : "running",
    deadline,
    daysLeft: Math.max(0, left),
    endsOnWeekend: isWeekend(deadline),
  };
}
