// Static preview (GitHub Pages): stands in for src/app/miete-teilen/actions.ts, which needs a server. See konto-actions.ts.
import type * as Real from "@/app/miete-teilen/actions";

export const shareRentAction: typeof Real.shareRentAction = async () => ({ error: "unauthenticated" });
