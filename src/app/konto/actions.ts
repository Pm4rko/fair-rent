"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { deleteAccount, loadSnapshot, saveSnapshot, setReminder } from "@/server/account";
import { parseFlow, type FlowState } from "@/state/flow";
import { isIsoDate } from "@/domain/date";

type Result = { ok: true } | { error: "unauthenticated" | "invalid" };

async function currentUserId(): Promise<string | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  return s?.user.id ?? null;
}

export async function saveFlowSnapshot(json: string): Promise<Result> {
  const id = await currentUserId();
  if (!id) return { error: "unauthenticated" };
  const state = parseFlow(json);
  if (!state) return { error: "invalid" };
  await saveSnapshot(id, state);
  return { ok: true };
}

export async function loadFlowSnapshot(): Promise<FlowState | null> {
  const id = await currentUserId();
  return id ? loadSnapshot(id) : null;
}

export async function setReminderAction(deadline: string): Promise<Result> {
  const id = await currentUserId();
  if (!id) return { error: "unauthenticated" };
  if (!isIsoDate(deadline)) return { error: "invalid" };
  await setReminder(id, deadline);
  return { ok: true };
}

/** Typed confirmation guards against a slip; the session ends first, then everything about the person is deleted. */
export async function deleteAccountAction(confirmation: string): Promise<Result> {
  const id = await currentUserId();
  if (!id) return { error: "unauthenticated" };
  if (confirmation.trim() !== "LÖSCHEN") return { error: "invalid" };
  await auth.api.signOut({ headers: await headers() });
  await deleteAccount(id);
  return { ok: true };
}
