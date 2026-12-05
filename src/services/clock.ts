import { isIsoDate, type IsoDate } from "@/domain/date";
import type { Clock } from "./types";

export class FixedClock implements Clock {
  readonly isSimulated = true;
  constructor(private readonly date: IsoDate) {}
  today(): IsoDate {
    return this.date;
  }
}

export class SystemClock implements Clock {
  readonly isSimulated = false;
  today(): IsoDate {
    // sv-SE formats as YYYY-MM-DD; Swiss date, not UTC (avoids being a day off around midnight).
    return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Zurich" });
  }
}

// Only a valid ISO date pins the clock (demo, tests); anything else is the real Swiss date.
export function selectClock(value: string | undefined): Clock {
  return value !== undefined && isIsoDate(value) ? new FixedClock(value) : new SystemClock();
}
