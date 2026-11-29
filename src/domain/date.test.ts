import { expect, it } from "vitest";
import { isIsoDate } from "./date";

it("isIsoDate", () => {
  expect(isIsoDate("2026-02-28")).toBe(true);
  for (const d of ["2026-02-30", "2026-13-01", "2026-01-32", "abc", "2026-1-1"]) expect(isIsoDate(d)).toBe(false);
});
