import { isIsoDate } from "@/domain/date";
import { parseChf } from "@/domain/money";
import type { RentInput } from "@/state/flow";

export type RentFormValues = { location: string; rooms: string; netRent: string; handover: string };
export type RentFormErrors = Partial<Record<keyof RentFormValues, string>>;

/** Query keys the start page uses to hand over incomplete input to /vergleich (lives here, not in a client module, so server pages can read it). */
export const QUERY = { location: "ort", rooms: "zimmer", netRent: "miete" } as const;

export const ROOM_OPTIONS = ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5+"];

function parseRooms(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (t === "5+") return 5.5;
  const n = Number(t);
  return t !== "" && n >= 1 && n <= 5 && Number.isInteger(n * 2) ? n : null;
}

export function validateRentForm(
  v: RentFormValues,
): { ok: true; rent: RentInput } | { ok: false; errors: RentFormErrors } {
  const errors: RentFormErrors = {};
  const plz = v.location.match(/\b[1-9]\d{3}\b/)?.[0];
  if (!plz) errors.location = "Bitte gib eine PLZ an, z. B. 8004.";
  const rooms = parseRooms(v.rooms);
  if (rooms === null) errors.rooms = "Bitte gib die Anzahl Zimmer an, z. B. 3.5.";
  const netRent = parseChf(v.netRent);
  if (netRent === null) errors.netRent = "Bitte gib die Nettomiete in Franken an, z. B. 2'150.";
  const handover = v.handover.trim() || null;
  if (handover !== null && !isIsoDate(handover)) errors.handover = "Bitte gib ein gültiges Datum an, z. B. 01.11.2026.";

  if (!plz || rooms === null || netRent === null || Object.keys(errors).length) return { ok: false, errors };
  const rest = v.location.replace(plz, "").replace(/^[\s,]+|[\s,]+$/g, "");
  return {
    ok: true,
    rent: { plz, place: rest || (plz.startsWith("80") ? "Zürich" : ""), rooms, netRent, handover },
  };
}
