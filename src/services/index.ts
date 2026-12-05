// The ONLY place to swap in real implementations (AI analysis, rent data, payment, ...).
// Pages import `services` from here and never instantiate demo classes themselves.
import type { Clock, ContractAnalyzer, ExpertReviewService, PaymentProvider, ReminderService, RentDataSource } from "./types";
import { selectClock } from "./clock";
import { DemoContractAnalyzer } from "./contract-analyzer";
import { AiContractAnalyzer } from "./ai-contract-analyzer";
import { IS_PREVIEW } from "@/lib/preview";
import { DemoExpertReview } from "./expert-review";
import { DemoPayment } from "./payment";
import { BfsRentData } from "./rent-data";
import { DemoReminders } from "./reminders";

const clock: Clock = selectClock(process.env.NEXT_PUBLIC_DEMO_TODAY);

export const services: {
  clock: Clock;
  rentData: RentDataSource;
  contractAnalyzer: ContractAnalyzer;
  payment: PaymentProvider;
  expertReview: ExpertReviewService;
  reminders: ReminderService;
} = {
  clock,
  rentData: new BfsRentData(),
  // The static preview has no server, so no AI: it keeps the demo. Tests opt in with NEXT_PUBLIC_AI_ANALYSIS.
  contractAnalyzer: IS_PREVIEW || process.env.NEXT_PUBLIC_AI_ANALYSIS === "off" ? new DemoContractAnalyzer(clock) : new AiContractAnalyzer(new DemoContractAnalyzer(clock)),
  payment: new DemoPayment(),
  expertReview: new DemoExpertReview(clock),
  reminders: new DemoReminders(),
};
