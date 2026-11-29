import { describe, expect, it } from "vitest";
import { validateUpload } from "./upload";

const MB = 1024 * 1024;
describe("validateUpload", () => {
  it("pdf ok", () => expect(validateUpload({ name: "a.pdf", type: "application/pdf", size: MB })).toEqual({ ok: true }));
  it("docx", () =>
    expect(validateUpload({ name: "a.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: 10 }))
      .toEqual({ ok: false, error: "Bitte lade ein PDF oder ein Foto hoch (PDF, JPG, PNG, HEIC)." }));
  it("too big", () =>
    expect(validateUpload({ name: "a.pdf", type: "application/pdf", size: 21 * MB }))
      .toEqual({ ok: false, error: "Die Datei ist grösser als 20 MB." }));
  it("heic by extension", () => expect(validateUpload({ name: "a.HEIC", type: "", size: 10 })).toEqual({ ok: true }));
});
