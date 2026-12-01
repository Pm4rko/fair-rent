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
  it.each([
    ["octet-stream with .pdf", "a.pdf", "application/octet-stream"],
    ["heif with .heic", "IMG_1.heic", "image/heif"],
    ["pdf type with odd extension", "scan.PDF_1", "application/pdf"],
  ])("accepts when type or extension matches: %s", (_n, name, type) =>
    expect(validateUpload({ name, type, size: 10 })).toEqual({ ok: true }));
  it.each([
    ["no dot in the name", "pdf", ""],
    ["no dot, even with a valid type", "vertrag", "application/pdf"],
    ["octet-stream with .exe", "a.exe", "application/octet-stream"],
  ])("rejects: %s", (_n, name, type) => expect(validateUpload({ name, type, size: 10 }).ok).toBe(false));
});
