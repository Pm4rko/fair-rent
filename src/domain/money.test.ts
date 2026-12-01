import { describe, expect, it } from "vitest";
import { formatChf, formatChfDash, parseChf } from "./money";

describe("parseChf", () => {
  it.each([
    ["2'150", 2150],
    ["2’150.–", 2150],
    ["CHF 2 150", 2150],
    ["2150.50", 2150.5],
    ["2150.-", 2150],
  ])("parses %s", (input, expected) => expect(parseChf(input)).toBe(expected));

  it.each(["", "abc", "-5", "0", "5-", "2150-"])("returns null for %j", (input) =>
    expect(parseChf(input)).toBeNull(),
  );
});

describe("formatChf", () => {
  it("formats integers and decimals", () => {
    expect(formatChf(2150)).toBe("CHF 2'150");
    expect(formatChf(19.5)).toBe("CHF 19.50");
  });
});

describe("formatChfDash", () => {
  it("adds .– to whole francs and keeps cents otherwise", () => {
    expect(formatChfDash(2150)).toBe("CHF 2'150.–");
    expect(formatChfDash(0)).toBe("CHF 0.–");
    expect(formatChfDash(19.5)).toBe("CHF 19.50");
  });
});
