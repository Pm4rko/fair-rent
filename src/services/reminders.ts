import { addDays } from "@/domain/date";
import type { ReminderService } from "./types";

export class DemoReminders implements ReminderService {
  readonly isSimulated = true;
  async schedule(r: { deadline: string }): Promise<{ remindOn: string[] }> {
    return { remindOn: [addDays(r.deadline, -9), addDays(r.deadline, -3)] };
  }
}
