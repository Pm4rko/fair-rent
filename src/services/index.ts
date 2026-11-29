// The ONLY place to swap in real implementations (AI analysis, rent data, payment, ...).
// Pages import `services` from here and never instantiate demo classes themselves.
import type { Clock, ContractAnalyzer, ExpertReviewService, PaymentProvider, ReminderService, RentDataSource } from "./types";
import { FixedClock, SystemClock } from "./clock";
import { DemoContractAnalyzer } from "./contract-analyzer";
import { DemoExpertReview } from "./expert-review";
import { DemoPayment } from "./payment";
import { DemoRentData } from "./rent-data";
import { DemoReminders } from "./reminders";

const demoToday = process.env.NEXT_PUBLIC_DEMO_TODAY;
const clock: Clock = demoToday === "system" ? new SystemClock() : new FixedClock(demoToday ?? "2026-11-09");

export const services: {
  clock: Clock;
  rentData: RentDataSource;
  contractAnalyzer: ContractAnalyzer;
  payment: PaymentProvider;
  expertReview: ExpertReviewService;
  reminders: ReminderService;
} = {
  clock,
  rentData: new DemoRentData(),
  contractAnalyzer: new DemoContractAnalyzer(clock),
  payment: new DemoPayment(),
  expertReview: new DemoExpertReview(clock),
  reminders: new DemoReminders(),
};
