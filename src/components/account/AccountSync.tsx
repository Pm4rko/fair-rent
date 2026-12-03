"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { loadFlowSnapshot, saveFlowSnapshot } from "@/app/konto/actions";
import { useFlow } from "@/state/FlowProvider";
import { initialFlowState } from "@/state/flow";

/**
 * Keeps the browser's flow and the account in step while signed in: once after sign-in, the saved progress
 * is restored when this browser has none; afterwards every change is saved (debounced 800 ms).
 */
export function AccountSync() {
  const { data } = authClient.useSession();
  const userId = data?.user.id ?? null;
  const { state, dispatch, ready } = useFlow();
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  const started = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !userId || started.current === userId) return;
    started.current = userId;
    const local = state;
    loadFlowSnapshot()
      .then((saved) => {
        if (saved && JSON.stringify(local) === JSON.stringify(initialFlowState)) dispatch({ type: "replace", state: saved });
      })
      .finally(() => setSyncedFor(userId));
  }, [ready, userId, state, dispatch]);

  useEffect(() => {
    if (!userId || syncedFor !== userId) return;
    const t = setTimeout(() => void saveFlowSnapshot(JSON.stringify(state)), 800);
    return () => clearTimeout(t);
  }, [state, userId, syncedFor]);

  return null;
}
