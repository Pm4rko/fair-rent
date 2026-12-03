import { ViewTransition, type ReactNode } from "react";

const slide = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "nav-fade" };

/**
 * Wraps one page so route changes animate: forward steps slide in from the right, «Zurück» from the left,
 * everything else crossfades. Lives in each page (not the layout), because layouts persist and never enter or exit.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={slide} exit={slide} default="none">
      {children}
    </ViewTransition>
  );
}
