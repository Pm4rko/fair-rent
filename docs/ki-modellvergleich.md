# KI-Vertragsprüfung: Modellvergleich (05.12.2026)

Testvertrag: erfundener Mietvertrag mit 10 Klauseln, davon 6 eingebaute Fallen (Heizungserneuerung in den Nebenkosten, Depot von 4 Monatsmieten auf das Konto der Vermieterin, Kündigungsfrist 1 Monat, Reparaturen bis CHF 500 zulasten Mieter, Rückgabe frisch gestrichen, Verzicht auf Mietzinsherabsetzung). Grundlage für die KI: OR Art. 253–273c und VMWG Art. 1–21 im Wortlaut (fedlex, Stand 01.10.2026 bzw. 01.10.2025).

| Modell (Cloudflare Workers AI) | Eingabe | Fallen gefunden | Dauer | Kosten pro Prüfung |
| --- | --- | --- | --- | --- |
| Gemma 4 26B, mit «Nachdenken» | PDF | 6 von 6 | 88–103 s | 258 Neurons |
| **Gemma 4 26B, ohne «Nachdenken» (gewählt)** | PDF | **6 von 6** | **36 s** | **183 Neurons** |
| Gemma 4 26B, ohne «Nachdenken» | 1 Foto | 6 von 6 | 46 s | ca. 200 Neurons (Lesen + Prüfen) |
| Mistral Small 3.1 24B | PDF | 4 von 6 (Reparaturen bis CHF 500 als «ok», Heizung nur «prüfen») | 34 s | teurer (Eingabe 3.5× Gemma) |

- Gratis-Kontingent: 10'000 Neurons pro Tag, also rund 50 Prüfungen pro Tag.
- Jeder genannte Gesetzesartikel wird im Code gegen den Gesetzestext geprüft; das Depot rechnet der Code selbst nach (Art. 257e Abs. 2 OR).
- Personendaten (Namen, Adressen, Telefon, E-Mail, IBAN) waren in beiden Wegen vor der Prüfung geschwärzt.
- Einschränkung: ein einziger Testvertrag, je ein Durchlauf. Für belastbare Aussagen braucht es mehr Verträge.
