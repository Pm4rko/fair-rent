"use client";

import { useSyncExternalStore } from "react";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const queries = [FINE, REDUCE].map((q) => window.matchMedia(q));
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}

/** True when the OS asks for less motion. Server render: false (the client corrects it on hydration). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(REDUCE).matches, () => false);
}

/** True for a mouse or trackpad with hover and no reduced-motion request: the only case where pointer-following motion is welcome. */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE).matches && !window.matchMedia(REDUCE).matches,
    () => false,
  );
}
