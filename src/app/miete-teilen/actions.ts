"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { shareRent, type ShareInput, type ShareResult } from "@/server/community";

export async function shareRentAction(input: ShareInput): Promise<ShareResult | { error: "unauthenticated" }> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return { error: "unauthenticated" };
  return shareRent(s.user.id, input);
}
