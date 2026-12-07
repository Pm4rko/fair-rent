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

export type PaymentMethod = "twint" | "card" | "postfinance" | "invoice";

export type PayResult = { status: "paid" } | { status: "failed"; error: string } | { status: "redirect"; url: string };

export interface PaymentProvider extends Simulatable {
  // What is paid for: the challenge accompaniment, or a donation. The contract check itself is free.
  // "redirect": TWINT/PostFinance-style checkout on the provider's page; the UI navigates there (needs a return page).
  pay(r: { product: "begleitung" | "spende"; method: PaymentMethod; amountChf: number }): Promise<PayResult>;
}

export interface ExpertReviewService extends Simulatable {
  // No answer date: the prototype has no experts yet, so it promises none (the Mappe lists finding them as next step).
  request(r: { topic: "vertrag" | "anfechtung" | "allgemein"; email: string; message?: string; reduced: boolean }): Promise<{ status: "requested" }>;
}

export interface ReminderService extends Simulatable {
  schedule(r: { deadline: IsoDate; email?: string }): Promise<{ remindOn: IsoDate[] }>;
}

/**
 * Comparison, contract check and Mietrecht-Hilfe are free (Mappe, Finanzierung). Paid: an expert's review and our
 * accompaniment. Reduced price, self-declared, for people in training and with a small income: the target group.
 */
export const prices = { expert: 29, expertReduced: 15, begleitung: 49, begleitungReduced: 25 };
export const REDUCED_FOR = "Lernende, Studierende und Personen mit kleinem Einkommen";

export type MailMessage = { to: string; subject: string; text: string; link?: string };
export interface Mailer extends Simulatable {
  send(m: MailMessage): Promise<void>;
}
