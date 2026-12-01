import { afterEach, describe, expect, it } from "vitest";
import { contractInput, setContractFile } from "./contract-file";

afterEach(() => setContractFile(null));

describe("contractInput", () => {
  it("maps the sample ref to a stable sample input", () => {
    expect(contractInput({ kind: "sample" })).toEqual({ kind: "sample" });
    expect(contractInput({ kind: "sample" })).toBe(contractInput({ kind: "sample" }));
  });
  it("returns null without ref or when the file is gone (reload) or does not match", () => {
    expect(contractInput(null)).toBeNull();
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).toBeNull();
    setContractFile(new File(["abc"], "anderer.pdf"));
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).toBeNull();
  });
  it("returns the held File in a stable object while name and size match", () => {
    const file = new File(["abc"], "mein.pdf");
    setContractFile(file);
    const a = contractInput({ kind: "file", name: "mein.pdf", size: 3 });
    expect(a).toEqual({ kind: "file", file });
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).toBe(a);
    setContractFile(new File(["abc"], "mein.pdf"));
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).not.toBe(a);
  });
});
