import { addDays, formatDateCh, isIsoDate, type IsoDate } from "@/domain/date";
import { formatChf, parseChf } from "@/domain/money";
import { MAX_AREA, MAX_PLACE, MAX_RENT, MIN_AREA, type RentInput } from "@/state/flow";
import { isCantonCode } from "@/domain/rent/cantons";

/** `location` (PLZ und Ort) and a required `canton` only matter for the petition; the comparison needs rooms and rent. */
export type RentFormValues = { location: string; rooms: string; netRent: string; handover: string; canton: string; area?: string };
export type RentFormErrors = Partial<Record<keyof RentFormValues, string>>;

/** Keys the start page and the canton pages use to hand input over to /vergleich. */
export const QUERY = { rooms: "zimmer", netRent: "miete", canton: "kanton" } as const;
type Prefill = Pick<RentFormValues, "rooms" | "netRent" | "canton">;
const PREFILL = ["rooms", "netRent", "canton"] as const;

/** URL fragment, not query: the fragment never reaches the server or its logs. "" when nothing was typed. */
export function prefillHash(v: Partial<Prefill>): string {
  const q = new URLSearchParams();
  for (const k of PREFILL) if (v[k]?.trim()) q.set(QUERY[k], v[k].trim());
  return q.size ? `#${q}` : "";
}

/** Untrusted input: every value capped at 100 characters; the form validates them again. Missing keys stay absent. */
export function readPrefill(hash: string): Partial<Prefill> {
  const q = new URLSearchParams(hash.replace(/^#/, ""));
  const out: Partial<Prefill> = {};
  for (const k of PREFILL) {
    const v = q.get(QUERY[k])?.slice(0, 100);
    if (v && (k !== "canton" || isCantonCode(v))) out[k] = v;
  }
  return out;
}

export const ROOM_OPTIONS = ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5+"];

/** Room stepper: half rooms from 1 to «5+». An empty value starts at a typical flat (3.5 up, 3 down). */
export function stepRooms(current: string, dir: 1 | -1): string {
  const i = ROOM_OPTIONS.indexOf(current.trim().replace(",", "."));
  if (i < 0) return dir === 1 ? "3.5" : "3";
  return ROOM_OPTIONS[Math.min(ROOM_OPTIONS.length - 1, Math.max(0, i + dir))];
}

export type StepKey = "rooms" | "netRent" | "area" | "handover";

/** What a closed card shows for its field; null when it is empty. Text that does not parse is shown as typed. */
export function summarise(key: StepKey, v: RentFormValues, newBuild = false): string | null {
  const raw = (v[key] ?? "").trim();
  if (!raw) return key === "handover" && newBuild ? "Neubau" : null;
  if (key === "rooms") return `${raw.replace(",", ".")} Zimmer`;
  if (key === "netRent") {
    const n = parseChf(raw);
    return n === null ? raw : formatChf(n);
  }
  if (key === "area") return `${raw.replace(/\s*m(²|2)$/i, "")} m²`;
  const date = isIsoDate(raw) ? formatDateCh(raw) : raw;
  return newBuild ? `${date} · Neubau` : date;
}

export function parseRooms(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (t === "5+") return 5.5;
  const n = Number(t);
  return t !== "" && n >= 1 && n <= 5.5 && Number.isInteger(n * 2) ? n : null;
}

/** «78», «78.5», «78 m²»: whole or decimal square metres; null when it is not a number. */
export function parseArea(s: string): number | null {
  const t = s.trim().replace(/\s*m(²|2)$/i, "").replace(",", ".");
  const n = Number(t);
  return t !== "" && Number.isFinite(n) ? Math.round(n) : null;
}

/** Handover dates a challenge can still use: from 30 days ago (deadline today) to one year ahead (contract signed early). */
export const handoverRange = (today: IsoDate) => ({ min: addDays(today, -30), max: addDays(today, 365) });

/** Comparison: rooms, net rent, optional living area and handover (the canton chosen on the map is kept when valid).
 *  `petition`: the challenge mini-form also needs the handover (deadline), PLZ and Ort and the canton (petition address). */
export function validateRentForm(
  v: RentFormValues,
  { petition = false, today }: { petition?: boolean; today?: IsoDate } = {},
): { ok: true; rent: RentInput } | { ok: false; errors: RentFormErrors } {
  const errors: RentFormErrors = {};
  const rooms = parseRooms(v.rooms);
  if (rooms === null) errors.rooms = "Bitte gib die Anzahl Zimmer an, z. B. 3.5.";
  const netRent = parseChf(v.netRent);
  if (netRent === null) errors.netRent = "Bitte gib die Nettomiete in Franken an, z. B. 2'150.";
  else if (netRent > MAX_RENT) errors.netRent = "Bitte prüfe die Nettomiete – sie scheint sehr hoch.";
  const handover = v.handover.trim() || null;
  if (handover !== null && !isIsoDate(handover)) errors.handover = "Bitte gib ein gültiges Datum an, z. B. 01.11.2026.";
  if (petition && handover === null) errors.handover = "Bitte gib das Datum der Übergabe an.";
  // A challenge is only open for 30 days after the handover (Art. 270 Abs. 1 OR): an older date cannot be used.
  else if (petition && today && handover && isIsoDate(handover)) {
    const range = handoverRange(today);
    if (handover < range.min) errors.handover = "Dieses Datum liegt mehr als 30 Tage zurück. Anfechten kannst du nur innert 30 Tagen nach der Übergabe.";
    else if (handover > range.max) errors.handover = "Bitte prüfe das Datum: Es liegt mehr als ein Jahr in der Zukunft.";
  }
  const canton = isCantonCode(v.canton) ? v.canton : null;
  let area: number | null = null;
  if (v.area?.trim()) {
    area = parseArea(v.area);
    if (area === null) errors.area = "Bitte gib die Wohnfläche in m² an, z. B. 78.";
    else if (area < MIN_AREA || area > MAX_AREA) errors.area = `Bitte prüfe die Wohnfläche – wir rechnen mit ${MIN_AREA} bis ${MAX_AREA} m².`;
  }

  let plz: string | null = null;
  let place: string | null = null;
  if (petition) {
    plz = v.location.match(/\b[1-9]\d{3}\b/)?.[0] ?? null;
    place = plz ? v.location.replace(plz, "").replace(/^[\s,]+|[\s,]+$/g, "") || (plz.startsWith("80") ? "Zürich" : "") : "";
    if (!plz || !place) errors.location = "Bitte gib PLZ und Ort an, z. B. 8004 Zürich.";
    else if (place.length > MAX_PLACE) errors.location = "Bitte gib einen kürzeren Ortsnamen an.";
    if (!canton) errors.canton = "Bitte wähle den Kanton der Wohnung.";
  }

  if (rooms === null || netRent === null || Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, rent: { rooms, netRent, handover, canton, plz: petition ? plz : null, place: petition ? place : null, ...(area !== null ? { area } : {}) } };
}
