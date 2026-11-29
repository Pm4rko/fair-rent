import { isIsoDate, type IsoDate } from "@/domain/date";
import type { Clock } from "./types";

export class FixedClock implements Clock {
  constructor(private readonly date: IsoDate) {}
  today(): IsoDate {
    return this.date;
  }
}

export class SystemClock implements Clock {
  today(): IsoDate {
    return new Date().toISOString().slice(0, 10);
  }
}

// Invalid or missing config falls back to the fixed demo date so addDays never throws.
export function selectClock(value: string | undefined): Clock {
  if (value === "system") return new SystemClock();
  return new FixedClock(value !== undefined && isIsoDate(value) ? value : "2026-11-09");
}
