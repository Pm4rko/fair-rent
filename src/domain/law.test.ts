import { expect, it } from "vitest";
import { lawHref } from "./law";

it("links OR and VMWG articles to their fedlex anchor", () => {
  expect(lawHref("Art. 257e Abs. 2 OR")).toBe("https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_257_e");
  expect(lawHref("Art. 270 OR")).toBe("https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_270");
  expect(lawHref("Art. 13 VMWG")).toBe("https://www.fedlex.admin.ch/eli/cc/1990/835_835_835/de#art_13");
  expect(lawHref("Art. 113 ZPO")).toBeNull();
});
