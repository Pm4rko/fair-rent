import "server-only";
import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { isCantonCode, type CantonCode } from "@/domain/rent/cantons";
import { MAX_RENT } from "@/state/flow";
import { services } from "@/services";
import { db } from "./db";
import { rentContribution, user } from "./schema";

export const MIN_GROUP = 10;

/** Required: canton, rooms, net rent, lease year. The rest is optional and stays null when not given. */
export type ShareInput = {
  canton: string;
  rooms: number;
  netRent: number;
  leaseStartYear: number;
  extraCosts?: number | null;
  area?: number | null;
  nonProfit?: boolean | null;
  furnished?: boolean | null;
};
export type ShareResult = { ok: true } | { error: "already-shared" | "invalid" };

const validRooms = (r: number) => Number.isFinite(r) && r >= 1 && r <= 5.5 && Number.isInteger(r * 2);

/**
 * One anonymous contribution per person and calendar year. The row has no user reference; the user record only
 * remembers the year (without touching updated_at), so a person cannot be linked to an amount.
 */
export async function shareRent(userId: string, input: ShareInput): Promise<ShareResult> {
  const today = services.clock.today();
  const year = Number(today.slice(0, 4));
  if (
    !isCantonCode(input.canton) ||
    !validRooms(input.rooms) ||
    !Number.isFinite(input.netRent) || input.netRent <= 0 || input.netRent > MAX_RENT ||
    !Number.isInteger(input.leaseStartYear) || input.leaseStartYear < 1950 || input.leaseStartYear > year ||
    (input.extraCosts != null && !(input.extraCosts >= 0 && input.extraCosts <= 5000)) ||
    (input.area != null && !(input.area >= 10 && input.area <= 500)) ||
    (input.nonProfit != null && typeof input.nonProfit !== "boolean") ||
    (input.furnished != null && typeof input.furnished !== "boolean")
  )
    return { error: "invalid" };

  return db.transaction(async (tx) => {
    const [u] = await tx.select({ shared: user.rentSharedYear, updatedAt: user.updatedAt }).from(user).where(eq(user.id, userId));
    if (!u) return { error: "invalid" } as const;
    if (u.shared === year) return { error: "already-shared" } as const;
    await tx.insert(rentContribution).values({
      // Random id instead of a counter: row order must not line up with the order in which people shared.
      id: randomInt(1, 2 ** 47),
      canton: input.canton,
      rooms: input.rooms,
      netRent: Math.round(input.netRent),
      leaseStartYear: input.leaseStartYear,
      extraCosts: input.extraCosts == null ? null : Math.round(input.extraCosts),
      area: input.area == null ? null : Math.round(input.area),
      nonProfit: input.nonProfit ?? null,
      furnished: input.furnished ?? null,
      createdMonth: today.slice(0, 7),
    });
    // Keep updated_at as it was: a fresh timestamp would tell when this person shared.
    await tx.update(user).set({ rentSharedYear: year, updatedAt: u.updatedAt }).where(eq(user.id, userId));
    return { ok: true } as const;
  });
}

export async function hasSharedThisYear(userId: string): Promise<boolean> {
  const [u] = await db.select({ shared: user.rentSharedYear }).from(user).where(eq(user.id, userId));
  return u?.shared === Number(services.clock.today().slice(0, 4));
}

/** Median net rent per canton for exactly this many rooms; only groups with at least MIN_GROUP contributions. */
export async function communityMedians(rooms: number): Promise<Partial<Record<CantonCode, { median: number; n: number }>>> {
  if (!validRooms(rooms)) return {};
  const rows = await db.select({ canton: rentContribution.canton, rent: rentContribution.netRent }).from(rentContribution).where(and(eq(rentContribution.rooms, rooms)));
  const groups = new Map<string, number[]>();
  for (const r of rows) groups.set(r.canton, [...(groups.get(r.canton) ?? []), r.rent]);
  const out: Partial<Record<CantonCode, { median: number; n: number }>> = {};
  for (const [canton, rents] of groups) {
    if (rents.length < MIN_GROUP || !isCantonCode(canton)) continue;
    const s = rents.sort((a, b) => a - b);
    const mid = s.length >> 1;
    out[canton] = { median: Math.round(s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2), n: s.length };
  }
  return out;
}
