import type { IsoDate } from "@/domain/date";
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
