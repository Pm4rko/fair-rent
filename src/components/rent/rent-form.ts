import { isIsoDate } from "@/domain/date";
import { parseChf } from "@/domain/money";
import { MAX_PLACE, MAX_RENT, type RentInput } from "@/state/flow";
import { isCantonCode } from "@/domain/rent/cantons";

/** `location` (PLZ und Ort) and a required `canton` only matter for the petition; the comparison needs rooms and rent. */
export type RentFormValues = { location: string; rooms: string; netRent: string; handover: string; canton: string };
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

function parseRooms(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (t === "5+") return 5.5;
  const n = Number(t);
  return t !== "" && n >= 1 && n <= 5.5 && Number.isInteger(n * 2) ? n : null;
}

/** Comparison: rooms, net rent, optional handover (the canton chosen on the map is kept when valid).
 *  `petition`: the challenge mini-form also needs the handover (deadline), PLZ and Ort and the canton (petition address). */
export function validateRentForm(
  v: RentFormValues,
  { petition = false } = {},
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
  const canton = isCantonCode(v.canton) ? v.canton : null;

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
  return { ok: true, rent: { rooms, netRent, handover, canton, plz: petition ? plz : null, place: petition ? place : null } };
}
