import type { Clause, ClauseStatus } from "@/domain/contract/types";
import type { IsoDate } from "@/domain/date";

export interface Simulatable {
  readonly isSimulated: boolean;
}

export interface Clock {
  today(): IsoDate;
}

export interface RentDataSource extends Simulatable {
  comparables(q: { plz: string; rooms: number }): Promise<number[]>;
  describe(): string;
}

export type ContractInput = { kind: "sample" } | { kind: "file"; name: string; size: number };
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

export interface PaymentProvider extends Simulatable {
  // "begleitung": challenge accompaniment (screen 09); Plan stays the contract checkout plans only.
  pay(r: { plan: Plan | "begleitung"; method: PaymentMethod; amountChf: number }): Promise<{ status: "paid" } | { status: "failed"; error: string }>;
}

export interface ExpertReviewService extends Simulatable {
  request(r: { topic: "vertrag" | "anfechtung" | "allgemein"; message?: string }): Promise<{ status: "requested"; answerBy: IsoDate }>;
}

export interface ReminderService extends Simulatable {
  schedule(r: { deadline: IsoDate; email?: string }): Promise<{ remindOn: IsoDate[] }>;
}

export const prices = { vorabcheck: 0, details: 19, expertAddon: 20, begleitung: 49 };
