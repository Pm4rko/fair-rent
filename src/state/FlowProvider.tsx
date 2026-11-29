"use client";
import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { flowReducer, initialFlowState, loadFlow, saveFlow, type FlowAction, type FlowState } from "./flow";

type Ctx = { state: FlowState; dispatch: (a: FlowAction) => void; ready: boolean };
const FlowContext = createContext<Ctx | null>(null);

// sessionStorage access itself can throw (blocked cookies); null means in-memory only.
function session(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

type Internal = FlowAction | { type: "hydrate"; state: FlowState };
type Store = { state: FlowState; ready: boolean };

function storeReducer(s: Store, a: Internal): Store {
  return a.type === "hydrate" ? { state: a.state, ready: true } : { ...s, state: flowReducer(s.state, a) };
}

export function FlowProvider({ children }: { children: ReactNode }) {
  const [{ state, ready }, dispatch] = useReducer(storeReducer, { state: initialFlowState, ready: false });

  useEffect(() => {
    dispatch({ type: "hydrate", state: loadFlow(session()) });
  }, []);

  useEffect(() => {
    if (ready) saveFlow(session(), state);
  }, [ready, state]);

  return <FlowContext.Provider value={{ state, dispatch, ready }}>{children}</FlowContext.Provider>;
}

export function useFlow(): Ctx {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error("useFlow must be used inside <FlowProvider>");
  return ctx;
}
