import { isIsoDate, type IsoDate } from "@/domain/date";
import type { PaymentMethod, Plan } from "@/services/types";

export type RentInput = { plz: string; place: string; rooms: number; netRent: number; handover: IsoDate | null };
/** Serialisable pointer to the contract; the File itself is held by state/contract-file.ts. */
export type ContractRef = { kind: "sample" } | { kind: "file"; name: string; size: number };
export type FlowState = {
  rent: RentInput | null;
  previousRent: number | null;
  hardship: boolean | null;
  // expertAnswerBy: set once the paid «details-expert» plan has actually been ordered.
  contract: { input: ContractRef | null; plan: Plan; method: PaymentMethod; paid: boolean; expertAnswerBy: IsoDate | null };
  challenge: { filing: "self" | "begleitung"; reminderSet: boolean; begleitungPaid: boolean };
};

export const initialFlowState: FlowState = {
  rent: null,
  previousRent: null,
  hardship: null,
  contract: { input: null, plan: "details", method: "twint", paid: false, expertAnswerBy: null },
  challenge: { filing: "self", reminderSet: false, begleitungPaid: false },
};

export type FlowAction =
  | { type: "setRent"; rent: RentInput }
  | { type: "setChallengeFacts"; previousRent: number | null; hardship: boolean | null }
  | { type: "setContractInput"; input: ContractRef }
  | { type: "setPlan"; plan: Plan }
  | { type: "setMethod"; method: PaymentMethod }
  | { type: "paid" }
  | { type: "expertRequested"; answerBy: IsoDate }
  | { type: "clearContract" }
  | { type: "setFiling"; filing: "self" | "begleitung" }
  | { type: "reminderSet" }
  | { type: "begleitungPaid" }
  | { type: "reset" };

export function flowReducer(s: FlowState, a: FlowAction): FlowState {
  switch (a.type) {
    case "setRent": return { ...s, rent: a.rent };
    case "setChallengeFacts": return { ...s, previousRent: a.previousRent, hardship: a.hardship };
    case "setContractInput": return { ...s, contract: { ...s.contract, input: a.input } };
    case "setPlan": return { ...s, contract: { ...s.contract, plan: a.plan } };
    case "setMethod": return { ...s, contract: { ...s.contract, method: a.method } };
    case "paid": return { ...s, contract: { ...s.contract, paid: true } };
    case "expertRequested": return { ...s, contract: { ...s.contract, expertAnswerBy: a.answerBy } };
    case "clearContract": return { ...s, contract: initialFlowState.contract };
    case "setFiling": return { ...s, challenge: { ...s.challenge, filing: a.filing } };
    case "reminderSet": return { ...s, challenge: { ...s.challenge, reminderSet: true } };
    case "begleitungPaid": return { ...s, challenge: { ...s.challenge, begleitungPaid: true } };
    case "reset": return initialFlowState;
  }
}

export const STORAGE_KEY = "fairrent.flow.v1";

/** Shared with the forms: what the loader accepts must be exactly what the forms can produce. */
export const MAX_RENT = 50_000;
export const MAX_PLACE = 100;
const MAX_FILE_NAME = 255;

export const hasRentInput = (s: FlowState): s is FlowState & { rent: RentInput } => s.rent !== null;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown, min: number, max = Infinity, minExclusive = false): v is number =>
  typeof v === "number" && Number.isFinite(v) && (minExclusive ? v > min : v >= min) && v <= max;
const numOrNull = (v: unknown, max = Infinity) => v === null || num(v, 0, max, true);
const boolOrNull = (v: unknown) => v === null || typeof v === "boolean";
const PLANS = ["details", "details-expert"];
const METHODS = ["twint", "card", "postfinance", "invoice"];

function validRent(r: unknown): boolean {
  return (
    isObj(r) && typeof r.plz === "string" && /^[1-9]\d{3}$/.test(r.plz) &&
    typeof r.place === "string" && r.place.length <= MAX_PLACE &&
    num(r.rooms, 1, 5.5) && Number.isInteger(r.rooms * 2) &&
    num(r.netRent, 0, MAX_RENT, true) &&
    (r.handover === null || (typeof r.handover === "string" && isIsoDate(r.handover)))
  );
}
function validInput(i: unknown): boolean {
  return i === null || (isObj(i) && (i.kind === "sample" || (i.kind === "file" && typeof i.name === "string" && i.name.length <= MAX_FILE_NAME && num(i.size, 0))));
}

// Trust boundary: all-or-nothing, any unexpected shape yields initialFlowState.
function isFlowState(v: unknown): v is FlowState {
  if (!isObj(v) || !isObj(v.contract) || !isObj(v.challenge)) return false;
  const c = v.contract, ch = v.challenge;
  return (
    (v.rent === null || validRent(v.rent)) && numOrNull(v.previousRent, MAX_RENT) && boolOrNull(v.hardship) &&
    validInput(c.input) && PLANS.includes(c.plan as string) && METHODS.includes(c.method as string) && typeof c.paid === "boolean" &&
    (c.expertAnswerBy === null || (typeof c.expertAnswerBy === "string" && isIsoDate(c.expertAnswerBy))) &&
    (ch.filing === "self" || ch.filing === "begleitung") && typeof ch.reminderSet === "boolean" && typeof ch.begleitungPaid === "boolean"
  );
}

export function loadFlow(storage: Pick<Storage, "getItem"> | null): FlowState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return initialFlowState;
    const parsed: unknown = JSON.parse(raw);
    return isFlowState(parsed) ? parsed : initialFlowState;
  } catch {
    return initialFlowState;
  }
}

export function saveFlow(storage: Pick<Storage, "setItem"> | null, s: FlowState): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: state stays in memory */
  }
}
