import { expect, it } from "vitest";
import { redact } from "./redact";

it("removes personal data but keeps amounts, dates, postcode and town", () => {
  const out = redact(
    [
      "Vermieterin: Immo Beispiel AG, Seestrasse 12, 8002 Zürich",
      "Mieter: Max Muster",
      "Kontakt: Herr Max Muster, 079 123 45 67, max.muster@example.ch",
      "IBAN CH93 0076 2011 6238 5295 7, AHV 756.1234.5678.97",
      "Nettomietzins CHF 2'150.–, Depot CHF 8'600.–, Mietbeginn 01.11.2026, Wohnung in 8004 Zürich",
    ].join("\n"),
  );
  for (const gone of ["Immo Beispiel", "Seestrasse", "Max", "Muster", "079", "example.ch", "CH93", "756.1234"]) expect(out).not.toContain(gone);
  for (const kept of ["Vermieterin:", "Mieter:", "CHF 2'150", "CHF 8'600", "01.11.2026", "8004 Zürich"]) expect(out).toContain(kept);
});
