# FairRent – Richtung A: Weiss + Haarlinien, ein Hover-System (Design)

Stand: 03.12.2026 · Nachtrag zu `2026-12-02-fairrent-brand-redesign-design.md` · vom Nutzer gewählt: Richtung A, Magnet «dezenter».

## Warum
Der Creme-Grund mit cremefarbenen Karten, beigen Innenflächen und weichen Schatten liest sich als KI-Standard (warmes Off-White + Waldgrün + weiche Karten). Alles ist eine Karte, nichts führt. Hover-Feedback ist uneinheitlich: Sekundär-Buttons, Nav-Links, Textlinks, Optionen, Zurück-Button und Tab-Leiste reagieren kaum.

## Entscheidungen
- **Grund:** reines Weiss `#FFFFFF`; Flächen kühl grau-grün `#F1F5F3` statt beige; Linien `#E2E8E5`.
- **Karten:** Haarlinie (1 px `--line`) statt Schatten; Radius 18 px. Schatten nur für schwebende Ebenen (Dialog, Formularkarte auf dem grünen Band), mit Versatz und weicher Unschärfe.
- **Farbfeld:** Waldgrün als eine grosse Fläche: Start-Hero und Footer. Amber bleibt Fläche für «fair?» und Fristen.
- **Eingabefelder:** eigener Randton `#879490` (3.15:1, WCAG 1.4.11).
- **Hover-System (eine Sprache, nur Maus):** Buttons +1 px hoch, Druck 1 px runter und `scale(.985)`; Primärfüllung tritt 14 % Richtung Tinte; Outline bekommt Hauch-Füllung und stärkeren Rand. Verlinkte Karten/Zeilen heben sich 2 px, Rand dunkler (Trefferfläche bleibt unter dem Zeiger). Pfeile 3 px. Textlinks: feine Ruhelinie, Tintenlinie zeichnet sich links→rechts. Hauptnavigation: Wörter mit gezeichneter Linie, aktuelle Seite mit 2-px-Balken (keine Pille). Optionen/Chips: Randwechsel + Druck. Fokus ohne Übergang.
- **Zeiten/Kurven:** 150 ms rein, 120 ms raus, 90 ms Druck; eine UI-Kurve `cubic-bezier(.2,.8,.2,1)`, eine Eintritts-Kurve `cubic-bezier(.22,1,.36,1)`.
- **Magnet:** nur auf 2–3 Hauptaktionen (Schnellvergleich, Vergleich absenden, «Nächste Schritte ansehen»), max. 4 px.
- **Reduzierte Bewegung:** keine Verschiebungen; Farbwechsel bleiben.

## Ansätze
A (gewählt) Weiss + Haarlinien; B «Formular» mit Tintenlinien; Mischform. A ändert Farben und Kanten, nicht die Layouts – geringstes Risiko.

## Nicht-Ziele
Keine Layout-, Text-, Routen- oder Logikänderungen.

## Umsetzung (kurz)
1. Tokens + Basis-CSS (Grund, Flächen, Linien, Feldrand, Schatten, Kurven, Zeiten, Hover-Klassen `btn-step`, `link-draw`, `lift`).
2. Komponenten: Card, Button, Chip, Option, Field, ListRow, BackLink, Badge-Flächen, Footer-Band, DesktopNav (Linie statt Pille), TabBar (Druck).
3. Textlinks auf `link-draw`, Magnet auf die drei Hauptaktionen begrenzen.
4. Prüfen: Tests, Typecheck, Lint, Build; Screenshots 1440/390; Hover-Zustände per Playwright; Kontraste.
