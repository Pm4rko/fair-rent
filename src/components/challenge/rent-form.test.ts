import { describe, expect, it } from "vitest";
import { parseRentForm } from "./rent-form";

describe("parseRentForm", () => {
  it("parses the demo values", () => {
    expect(parseRentForm({ handover: "2026-11-01", netRent: "2'150", plzOrt: " 8004 Zürich ", rooms: "3,5" })).toEqual({
      rent: { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: "2026-11-01" },
    });
  });

  it("reports every invalid field instead of throwing", () => {
    const r = parseRentForm({ handover: "", netRent: "abc", plzOrt: "Zürich", rooms: "3.3" });
    expect("errors" in r && Object.keys(r.errors).sort()).toEqual(["handover", "netRent", "plzOrt", "rooms"]);
  });

  it("rejects rooms outside 1 to 5.5", () => {
    const r = parseRentForm({ handover: "2026-11-01", netRent: "2150", plzOrt: "8004 Zürich", rooms: "6" });
    expect("errors" in r && r.errors.rooms).toBeTruthy();
  });
});
