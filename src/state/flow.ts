import { isIsoDate, type IsoDate } from "@/domain/date";
import { isCantonCode, type CantonCode } from "@/domain/rent/cantons";
import { MAX_COMPARABLES, type Comparable } from "@/domain/challenge/comparables";

/** The comparison needs only rooms and net rent; the canton comes from the map; PLZ and place only for the petition. */
export type RentInput = {
  rooms: number;
  netRent: number;
  handover: IsoDate | null;
  canton: CantonCode | null;
  plz: string | null;
  place: string | null;
  /** Living area in m², optional: compares with the canton's rent per m². Older sessions have none. */
  area?: number | null;
  /** First tenant of a new build: compared with new builds instead of all new tenancies. */
  newBuild?: boolean;
};
/** Serialisable pointer to the contract; the File itself is held by state/contract-file.ts. */
export type ContractRef = { kind: "sample" } | { kind: "file"; name: string; size: number };
export type FlowState = {
  rent: RentInput | null;
  previousRent: number | null;
  hardship: boolean | null;
  // expertAnswerBy: set once the paid «details-expert» plan has actually been ordered.
  contract: { input: ContractRef | null };
  // comparables, builtYear: optional proof for the challenge (Art. 11 VMWG); older sessions have neither.
  challenge: { filing: "self" | "begleitung"; reminderSet: boolean; begleitungPaid: boolean; comparables: Comparable[]; builtYear: number | null };
};

export const initialFlowState: FlowState = {
  rent: null,
  previousRent: null,
  hardship: null,
  contract: { input: null },
  challenge: { filing: "self", reminderSet: false, begleitungPaid: false, comparables: [], builtYear: null },
};

export type FlowAction =
  | { type: "setRent"; rent: RentInput }
  | { type: "setCanton"; canton: CantonCode }
  | { type: "setChallengeFacts"; previousRent: number | null; hardship: boolean | null }
  | { type: "setContractInput"; input: ContractRef }
  | { type: "clearContract" }
  | { type: "setFiling"; filing: "self" | "begleitung" }
  | { type: "reminderSet" }
  | { type: "begleitungPaid" }
  | { type: "setComparables"; comparables: Comparable[] }
  | { type: "setBuiltYear"; builtYear: number | null }
  | { type: "reset" }
  | { type: "replace"; state: FlowState };

export function flowReducer(s: FlowState, a: FlowAction): FlowState {
  switch (a.type) {
    case "setRent": return { ...s, rent: a.rent };
    case "setCanton": return s.rent ? { ...s, rent: { ...s.rent, canton: a.canton } } : s;
    case "setChallengeFacts": return { ...s, previousRent: a.previousRent, hardship: a.hardship };
    case "setContractInput": return { ...s, contract: { ...s.contract, input: a.input } };
    case "clearContract": return { ...s, contract: initialFlowState.contract };
    case "setFiling": return { ...s, challenge: { ...s.challenge, filing: a.filing } };
    case "reminderSet": return { ...s, challenge: { ...s.challenge, reminderSet: true } };
    case "begleitungPaid": return { ...s, challenge: { ...s.challenge, begleitungPaid: true } };
    case "setComparables": return { ...s, challenge: { ...s.challenge, comparables: a.comparables } };
    case "setBuiltYear": return { ...s, challenge: { ...s.challenge, builtYear: a.builtYear } };
    case "reset": return initialFlowState;
    case "replace": return a.state;
  }
}

export const STORAGE_KEY = "fairrent.flow.v1";

/** Shared with the forms: what the loader accepts must be exactly what the forms can produce. */
export const MAX_RENT = 50_000;
export const MAX_PLACE = 100;
export const MIN_AREA = 10;
export const MAX_AREA = 400;
const MAX_FILE_NAME = 255;
export const MAX_ADDRESS = 120;
/** Building years the forms accept: old town houses to flats still being built. */
export const yearRange = (today: IsoDate) => ({ min: 1500, max: Number(today.slice(0, 4)) + 3 });

export const hasRentInput = (s: FlowState): s is FlowState & { rent: RentInput } => s.rent !== null;
/** The petition needs the flat's PLZ and place. */
export const hasAddress = (r: RentInput): r is RentInput & { plz: string; place: string } => !!r.plz && !!r.place;
/** Zürich rules (Formularpflicht, Schlichtungsbehörde text): known from the canton, or from an 80xx PLZ. */
export const isZurich = (r: RentInput): boolean => r.canton === "ZH" || (r.plz?.startsWith("80") ?? false);

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown, min: number, max = Infinity, minExclusive = false): v is number =>
  typeof v === "number" && Number.isFinite(v) && (minExclusive ? v > min : v >= min) && v <= max;
const numOrNull = (v: unknown, max = Infinity) => v === null || num(v, 0, max, true);
const boolOrNull = (v: unknown) => v === null || typeof v === "boolean";

// Older sessions (v1) stored plz/place and no canton; missing fields are read as null.
const optional = (v: unknown, ok: (x: unknown) => boolean) => v === undefined || v === null || ok(v);
function validRent(r: unknown): boolean {
  return (
    isObj(r) &&
    optional(r.plz, (x) => typeof x === "string" && /^[1-9]\d{3}$/.test(x)) &&
    optional(r.place, (x) => typeof x === "string" && x.length <= MAX_PLACE) &&
    optional(r.canton, (x) => typeof x === "string" && isCantonCode(x)) &&
    num(r.rooms, 1, 5.5) && Number.isInteger(r.rooms * 2) &&
    num(r.netRent, 0, MAX_RENT, true) &&
    optional(r.area, (x) => num(x, MIN_AREA, MAX_AREA)) &&
    optional(r.newBuild, (x) => typeof x === "boolean") &&
    (r.handover === null || (typeof r.handover === "string" && isIsoDate(r.handover)))
  );
}
const validYear = (y: unknown) => num(y, 1500, 2200) && Number.isInteger(y);
function validComparable(c: unknown): boolean {
  return (
    isObj(c) &&
    typeof c.address === "string" && c.address.length > 0 && c.address.length <= MAX_ADDRESS &&
    typeof c.plz === "string" && /^[1-9]\d{3}$/.test(c.plz) &&
    num(c.rooms, 1, 5.5) && Number.isInteger(c.rooms * 2) &&
    (c.area === null || num(c.area, MIN_AREA, MAX_AREA)) &&
    (c.builtYear === null || validYear(c.builtYear)) &&
    num(c.netRent, 0, MAX_RENT, true) &&
    typeof c.similar === "boolean"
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
    validInput(c.input) &&
    (ch.filing === "self" || ch.filing === "begleitung") && typeof ch.reminderSet === "boolean" && typeof ch.begleitungPaid === "boolean" &&
    optional(ch.comparables, (x) => Array.isArray(x) && x.length <= MAX_COMPARABLES && x.every(validComparable)) &&
    optional(ch.builtYear, validYear)
  );
}

function normalise(s: FlowState): FlowState {
  s = { ...s, challenge: { ...s.challenge, comparables: s.challenge.comparables ?? [], builtYear: s.challenge.builtYear ?? null } };
  if (!s.rent) return s;
  const r = s.rent as Partial<RentInput> & Pick<RentInput, "rooms" | "netRent" | "handover">;
  return {
    ...s,
    rent: { rooms: r.rooms, netRent: r.netRent, handover: r.handover, canton: r.canton ?? null, plz: r.plz ?? null, place: r.place ?? null, ...(r.area ? { area: r.area } : {}), ...(r.newBuild ? { newBuild: true } : {}) },
  };
}

/** The trust boundary as a function: the parsed state, or null for anything the forms could not have produced. */
export function parseFlow(raw: string): FlowState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isFlowState(parsed) ? normalise(parsed) : null;
  } catch {
    return null;
  }
}

export function loadFlow(storage: Pick<Storage, "getItem"> | null): FlowState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    return (raw && parseFlow(raw)) || initialFlowState;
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
