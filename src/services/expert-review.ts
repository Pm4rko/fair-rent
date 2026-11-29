import { addDays, isWeekend } from "@/domain/date";
import type { Clock, ExpertReviewService } from "./types";

export class DemoExpertReview implements ExpertReviewService {
  readonly isSimulated = true;
  constructor(private readonly clock: Clock) {}
  async request(): Promise<{ status: "requested"; answerBy: string }> {
    let d = this.clock.today();
    for (let left = 2; left > 0; ) {
      d = addDays(d, 1);
      if (!isWeekend(d)) left--;
    }
    return { status: "requested", answerBy: d };
  }
}
