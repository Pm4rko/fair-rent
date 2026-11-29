import { addDays, daysBetween, isWeekend, type IsoDate } from "../date";

export type DeadlineInfo = {
  status: "not-started" | "running" | "expired";
  deadline: IsoDate;
  daysLeft: number;
  endsOnWeekend: boolean;
};

/** Art. 270 Abs. 1 OR: 30 Tage ab Übernahme; Wochenende verschiebt das Fristende nicht. */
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
