import type { CantonComparison, Refine } from "@/domain/rent/compare";
import type { Clause, ClauseStatus } from "@/domain/contract/types";
import type { IsoDate } from "@/domain/date";

export interface Simulatable {
  readonly isSimulated: boolean;
}

// A fixed demo date is simulated too: pages then label every deadline as computed from the example date.
export interface Clock extends Simulatable {
  today(): IsoDate;
}

export interface RentDataSource extends Simulatable {
  compare(netRent: number, rooms: number, refine?: Refine): CantonComparison[];
  describe(): string;
}

/** `files`: one PDF, or up to 10 photos (one per page) already shrunk to JPEG in the browser. */
export type ContractInput = { kind: "sample" } | { kind: "file"; files: File[] };
export type Precheck = {
  source: "sample" | "analyzed";
  fileName: string;
  totalClauses: number;
  counts: Record<ClauseStatus, number>;
};
export type Analysis = Precheck & { clauses: Clause[]; deletesOn: IsoDate };

export interface ContractAnalyzer extends Simulatable {
  precheck(i: ContractInput): Promise<Precheck>;
  analyze(i: ContractInput): Promise<Analysis>;
}

export type Plan = "details" | "details-expert";
export type PaymentMethod = "twint" | "card" | "postfinance" | "invoice";

export type PayResult = { status: "paid" } | { status: "failed"; error: string } | { status: "redirect"; url: string };

export interface PaymentProvider extends Simulatable {
  // "begleitung": challenge accompaniment (screen 09); Plan stays the contract checkout plans only.
  // "redirect": TWINT/PostFinance-style checkout on the provider's page; the UI navigates there (needs a return page).
  pay(r: { plan: Plan | "begleitung"; method: PaymentMethod; amountChf: number }): Promise<PayResult>;
}

export interface ExpertReviewService extends Simulatable {
  request(r: { topic: "vertrag" | "anfechtung" | "allgemein"; message?: string }): Promise<{ status: "requested"; answerBy: IsoDate }>;
}

export interface ReminderService extends Simulatable {
  schedule(r: { deadline: IsoDate; email?: string }): Promise<{ remindOn: IsoDate[] }>;
}

export const prices = { vorabcheck: 0, details: 19, expertAddon: 20, begleitung: 49 };

export type MailMessage = { to: string; subject: string; text: string; link?: string };
export interface Mailer extends Simulatable {
  send(m: MailMessage): Promise<void>;
}
