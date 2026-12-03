import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { mockMatchMedia } from "./match-media";

// jsdom has no matchMedia; default: no query matches (coarse pointer, motion allowed).
// Node-environment tests (server code) have no window.
beforeEach(() => {
  if (typeof window !== "undefined") mockMatchMedia();
});
// Vitest runs without globals, so Testing Library cannot register its own cleanup.
afterEach(cleanup);
