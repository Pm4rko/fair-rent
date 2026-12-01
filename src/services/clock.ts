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

// Invalid or missing config falls back to the fixed demo date so addDays never throws.
export function selectClock(value: string | undefined): Clock {
  if (value === "system") return new SystemClock();
  return new FixedClock(value !== undefined && isIsoDate(value) ? value : "2026-11-09");
}
