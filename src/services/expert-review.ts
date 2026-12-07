import type { ExpertReviewService } from "./types";

export class DemoExpertReview implements ExpertReviewService {
  readonly isSimulated = true;
  async request(): Promise<{ status: "requested" }> {
    return { status: "requested" };
  }
}
