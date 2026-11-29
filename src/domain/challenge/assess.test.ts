import { describe, expect, it } from "vitest";
import { assessChallenge } from "./assess";

describe("assessChallenge", () => {
  it("increase >= 10%", () =>
    expect(assessChallenge({ netRent: 2150, previousRent: 1890 })).toEqual({
      increasePct: 13.8, increaseChf: 260, verdict: "moeglich", reasons: ["erhoehung"],
    }));
  it("small increase", () =>
    expect(assessChallenge({ netRent: 2150, previousRent: 2000 }).verdict).toBe("eher-nicht"));
  it("no previous rent", () =>
    expect(assessChallenge({ netRent: 2150, previousRent: null }).verdict).toBe("unklar"));
  it("hardship", () => {
    const r = assessChallenge({ netRent: 2150, previousRent: null, hardship: true });
    expect(r.verdict).toBe("moeglich");
    expect(r.reasons).toEqual(["zwangslage"]);
  });
  it("previous rent 0", () => {
    const r = assessChallenge({ netRent: 2150, previousRent: 0 });
    expect(r.verdict).toBe("unklar");
    expect(r.increasePct).toBeNull();
  });
});
