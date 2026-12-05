import { afterEach, describe, expect, it } from "vitest";
import { contractInput, refOf, setContractFiles } from "./contract-file";

afterEach(() => setContractFiles([]));

describe("contractInput", () => {
  it("maps the sample ref to a stable sample input", () => {
    expect(contractInput({ kind: "sample" })).toEqual({ kind: "sample" });
    expect(contractInput({ kind: "sample" })).toBe(contractInput({ kind: "sample" }));
  });
  it("returns null without ref or when the files are gone (reload) or do not match", () => {
    expect(contractInput(null)).toBeNull();
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).toBeNull();
    setContractFiles([new File(["abc"], "anderer.pdf")]);
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).toBeNull();
  });
  it("returns the held files in a stable object while name and size match", () => {
    const file = new File(["abc"], "mein.pdf");
    setContractFiles([file]);
    const a = contractInput({ kind: "file", name: "mein.pdf", size: 3 });
    expect(a).toEqual({ kind: "file", files: [file] });
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).toBe(a);
    setContractFiles([new File(["abc"], "mein.pdf")]);
    expect(contractInput({ kind: "file", name: "mein.pdf", size: 3 })).not.toBe(a);
  });
  it("names several photos by their count and adds up their size", () => {
    const files = [new File(["ab"], "s1.jpg"), new File(["cde"], "s2.jpg")];
    expect(refOf(files)).toEqual({ name: "2 Fotos", size: 5 });
    setContractFiles(files);
    expect(contractInput({ kind: "file", name: "2 Fotos", size: 5 })).toEqual({ kind: "file", files });
  });
});
