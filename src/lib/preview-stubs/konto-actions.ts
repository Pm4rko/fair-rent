// Static preview (GitHub Pages): stands in for src/app/konto/actions.ts, which needs a server. Same exports; nobody is
// ever signed in there, so every call answers as for a guest. Wired up in next.config.ts (turbopack.resolveAlias).
import type * as Real from "@/app/konto/actions";

export const saveFlowSnapshot: typeof Real.saveFlowSnapshot = async () => ({ error: "unauthenticated" });
export const loadFlowSnapshot: typeof Real.loadFlowSnapshot = async () => null;
export const setReminderAction: typeof Real.setReminderAction = async () => ({ error: "unauthenticated" });
export const deleteAccountAction: typeof Real.deleteAccountAction = async () => ({ error: "unauthenticated" });
