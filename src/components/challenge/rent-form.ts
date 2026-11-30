import { isIsoDate } from "@/domain/date";
import { parseChf } from "@/domain/money";
import type { RentInput } from "@/state/flow";

export type RentFormValues = { handover: string; netRent: string; plzOrt: string; rooms: string };
export type RentFormErrors = Partial<Record<keyof RentFormValues, string>>;

/** Mini-form on /anfechtung (no prior comparison): all four fields are required for deadline and petition. */
export function parseRentForm(v: RentFormValues): { rent: RentInput } | { errors: RentFormErrors } {
  const errors: RentFormErrors = {};
  if (!isIsoDate(v.handover)) errors.handover = "Bitte gib ein gültiges Datum ein.";
  const netRent = parseChf(v.netRent);
  if (netRent === null) errors.netRent = "Bitte gib einen Betrag in CHF ein, z. B. 2'150.";
  const plzOrt = v.plzOrt.trim().match(/^(\d{4})\s+(\S.*)$/);
  if (!plzOrt) errors.plzOrt = "Bitte gib PLZ und Ort ein, z. B. 8004 Zürich.";
  const rooms = Number(v.rooms.trim().replace(",", "."));
  const roomsOk = v.rooms.trim() !== "" && rooms >= 1 && rooms <= 5.5 && Number.isInteger(rooms * 2);
  if (!roomsOk) errors.rooms = "Bitte gib die Zimmerzahl ein, z. B. 3.5 (1 bis 5.5).";
  if (Object.keys(errors).length || !plzOrt || netRent === null) return { errors };
  return { rent: { plz: plzOrt[1], place: plzOrt[2].trim(), rooms, netRent, handover: v.handover } };
}
