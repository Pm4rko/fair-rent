import "server-only";
import { eq } from "drizzle-orm";
import { parseFlow, type FlowState } from "@/state/flow";
import type { IsoDate } from "@/domain/date";
import { isIsoDate } from "@/domain/date";
import { db } from "./db";
import { account, flowSnapshot, reminderOptIn, session, user } from "./schema";

/** Saves the flow for a signed-in person; only states the browser loader would accept (the same trust boundary). */
export async function saveSnapshot(userId: string, state: FlowState): Promise<void> {
  const json = JSON.stringify(state);
  if (!parseFlow(json)) throw new Error("invalid flow state");
  await db
    .insert(flowSnapshot)
    .values({ userId, json })
    .onConflictDoUpdate({ target: flowSnapshot.userId, set: { json, updatedAt: new Date() } });
}

export async function loadSnapshot(userId: string): Promise<FlowState | null> {
  const [row] = await db.select().from(flowSnapshot).where(eq(flowSnapshot.userId, userId));
  return row ? parseFlow(row.json) : null;
}

export async function setReminder(userId: string, deadline: IsoDate): Promise<void> {
  if (!isIsoDate(deadline)) throw new Error("invalid date");
  await db.insert(reminderOptIn).values({ userId, deadline }).onConflictDoUpdate({ target: reminderOptIn.userId, set: { deadline } });
}

export async function getReminder(userId: string): Promise<IsoDate | null> {
  const [row] = await db.select().from(reminderOptIn).where(eq(reminderOptIn.userId, userId));
  return (row?.deadline as IsoDate | undefined) ?? null;
}

/** Removes the person and everything linked to them. Rent contributions carry no user reference and stay. */
export async function deleteAccount(userId: string): Promise<void> {
  // Explicit deletes: SQLite only cascades with PRAGMA foreign_keys, which a hosted libSQL may not guarantee.
  await db.transaction(async (tx) => {
    await tx.delete(flowSnapshot).where(eq(flowSnapshot.userId, userId));
    await tx.delete(reminderOptIn).where(eq(reminderOptIn.userId, userId));
    await tx.delete(session).where(eq(session.userId, userId));
    await tx.delete(account).where(eq(account.userId, userId));
    await tx.delete(user).where(eq(user.id, userId));
  });
}
