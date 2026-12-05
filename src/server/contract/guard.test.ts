import { describe, expect, it } from "vitest";
import { allow, MAX_PER_HOUR, readUpload } from "./guard";

const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 1]);
const jpg = new Uint8Array([0xff, 0xd8, 0xff, 1]);
const exe = new Uint8Array([0x4d, 0x5a, 0, 0]);

describe("readUpload", () => {
  it("accepts one PDF or photos by their bytes, whatever the name says", () => {
    expect(readUpload([{ bytes: pdf }])).toMatchObject({ kind: "pdf" });
    expect(readUpload([{ bytes: jpg }, { bytes: jpg }])).toMatchObject({ kind: "images" });
    expect(readUpload([{ bytes: exe }])).toHaveProperty("error");
    expect(readUpload([{ bytes: pdf }, { bytes: jpg }])).toHaveProperty("error");
    expect(readUpload(Array(11).fill({ bytes: jpg }))).toHaveProperty("error");
    expect(readUpload([])).toHaveProperty("error");
  });
});

it("allows 10 checks per hour and address", () => {
  const t = 1_000_000;
  for (let i = 0; i < MAX_PER_HOUR; i++) expect(allow("1.2.3.4", t)).toBe(true);
  expect(allow("1.2.3.4", t)).toBe(false);
  expect(allow("5.6.7.8", t)).toBe(true);
  expect(allow("1.2.3.4", t + 61 * 60 * 1000)).toBe(true);
});
