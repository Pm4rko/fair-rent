"use client";

import { useEffect, useRef, useState } from "react";
import { useSignedIn } from "@/lib/use-signed-in";
import { loadFlowSnapshot, saveFlowSnapshot } from "@/app/konto/actions";
import { useFlow } from "@/state/FlowProvider";
import { initialFlowState, type FlowAction } from "@/state/flow";

/** Which account the progress in this tab belongs to; absent while it was made signed out. */
export const OWNER_KEY = "fairrent.flow.owner";

function readOwner(): string | null {
  try {
    return window.sessionStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}
function writeOwner(userId: string | null) {
  try {
    if (userId) window.sessionStorage.setItem(OWNER_KEY, userId);
    else window.sessionStorage.removeItem(OWNER_KEY);
  } catch {
    // Storage blocked: the flow lives in memory only and goes with the tab anyway.
  }
}

/** On sign-out and account deletion: the next person in this tab starts empty. */
export function forgetAccountProgress(dispatch: (a: FlowAction) => void) {
  dispatch({ type: "reset" });
  writeOwner(null);
}

/**
 * Keeps the browser's flow and the account in step while signed in. Once after sign-in: progress that belongs to
 * another account is replaced by this account's saved progress (or emptied); progress made while signed out is kept
 * and saved; an empty browser gets the saved progress. Afterwards every change is saved (debounced 800 ms).
 */
export function AccountSync() {
  const { userId } = useSignedIn();
  const { state, dispatch, ready } = useFlow();
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  const started = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !userId || started.current === userId) return;
    started.current = userId;
    const owner = readOwner();
    const foreign = owner !== null && owner !== userId;
    const empty = JSON.stringify(state) === JSON.stringify(initialFlowState);
    if (foreign) dispatch({ type: "reset" });
    loadFlowSnapshot()
      .catch(() => null)
      .then((saved) => {
        if (saved && (foreign || empty)) dispatch({ type: "replace", state: saved });
      })
      .finally(() => {
        writeOwner(userId);
        setSyncedFor(userId);
      });
  }, [ready, userId, state, dispatch]);

  useEffect(() => {
    if (!userId || syncedFor !== userId) return;
    const t = setTimeout(() => void saveFlowSnapshot(JSON.stringify(state)), 800);
    return () => clearTimeout(t);
  }, [state, userId, syncedFor]);

  return null;
}
