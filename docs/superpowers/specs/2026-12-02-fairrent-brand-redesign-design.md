# FairRent – Marken-Redesign, Bewegung und UX (Design)

Stand: 02.12.2026 · Branch `claude/fairrent-brand-redesign` (von `main`)

## Warum

FairRent wird an der «Höhle der Löwen» der Schule präsentiert, soll aber so gebaut sein, dass echte Mieterinnen und Mieter es benutzen können. Die App funktioniert bereits (drei Abläufe, Tests grün), sieht aber noch nach Vorlage aus: Limetten-Akzent ohne Bezug zur Marke, Platzhalter-Logo, Mono-Kicker über jedem Schritt, drei gleich grosse Icon-Karten, Farbbalken an der Seite von Karten. Das neue Logo (zwei überlappende Häuser) und seine Farben sollen die App tragen, Bewegung soll sie lebendig und verständlich machen.

## Ziele

1. Neues Logo (Zeichen + Wortmarke) in Kopfzeile, Favicon und App-Icon.
2. Farbsystem aus dem Logo: Creme `#F7F4EC`, Waldgrün `#0A3F36`, Grün `#0E7C66`, Amber `#F2A922`.
3. Weg vom KI-Look: die von impeccable verbotenen Muster entfernen (Kicker/Eyebrows, Seitenbalken, gleich grosse Icon-Karten als Seitenstruktur, Mono als Kostüm).
4. Bewegung nach Apple-Prinzipien: Reaktion beim Drücken, Federn statt fester Kurven, unterbrechbar, Ein- und Austritt auf gleichem Weg; magnetische Haupt-Buttons.
5. Abläufe leichter verständlich: benannte Schritte statt «SCHRITT 1 VON 2», klare nächste Aktion pro Bildschirm, Ergebnis auf einen Blick.

## Nicht-Ziele

- Keine neuen Routen, keine Änderungen an Domänenlogik (`src/domain`), Diensten (`src/services`) oder Rechtstexten.
- Kein Dark Mode in dieser Etappe.
- Keine neue Komponentenbibliothek (shadcn o. ä.).

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es «schön» aussieht)

- Bewegung, die Inhalte verzögert oder versteckt; Einblenden jeder Karte beim Scrollen.
- Amber als Textfarbe auf Creme (Kontrast 1.8:1).
- Verlust von Barrierefreiheit: Fokusringe, Tastaturbedienung, `prefers-reduced-motion`, `prefers-reduced-transparency` müssen weiter funktionieren.
- Erfundene Zahlen, Bewertungen oder Kundenlogos.

## Ansätze (gewählt: 1)

1. **Gewählt – Marken-Tokens + überarbeitete Komponenten, Motion-Bibliothek + native Seitenübergänge.** Tokens in `globals.css` austauschen, Komponenten und Seiten-Hierarchie überarbeiten, Federn über `motion` (per `LazyMotion` geladen), Seitenwechsel über Reacts `<ViewTransition>` (React 19.3, in Next 16 dokumentiert). Bestehende Tests bleiben.
2. *CSS-only ohne neue Abhängigkeit* – leichter, aber Animationen sind nicht sauber unterbrechbar, die Ergebnis-Enthüllung wirkt geskriptet.
3. *Neue Komponentenbibliothek* – verworfen: ersetzt getestete Komponenten und macht die App generischer.

## Visuelle Welt

**Modus:** Startseite = Persuade (überzeugen, handeln). Abläufe, Ergebnisse, Hilfe = Operate/Read (Aufgabe erledigen, verstehen). Die Marke trägt dort nur Typo, Farbe, Dichte und eine Signatur-Bewegung; Steuerelemente bleiben vertraut.

### Farben (Tokens)

| Token | Wert | Zweck |
|---|---|---|
| `--bg` | `#F7F4EC` | Seitengrund (Creme aus dem Logo) |
| `--paper` | `#FFFDF8` | Karten, Dialoge |
| `--surface` | `#EFEADF` | ruhige Flächen, Chips, Icon-Kacheln |
| `--line` / `--line-strong` | `#E4DECF` / `#CBC3AF` | Linien, Rahmen |
| `--ink` | `#0C2E28` | Text (grün getöntes Schwarz) |
| `--ink-2` / `--muted` | `#34504A` / `#5B6B65` | Sekundärtext (≥4.5:1 auf Creme, beim Bau messen) |
| `--forest` | `#0A3F36` | Haupt-Button, Hero-Band, aktive Zustände |
| `--green` | `#0E7C66` | Links, Fokusring, «Üblich», Fortschritt |
| `--green-soft` | `#DCEEE7` | Auswahl, aktiver Tab |
| `--amber` | `#F2A922` | nur Fläche: «fair?»-Markierung, Frist-Akzent, Logo |
| `--amber-soft` | `#FCEFCF` | Frist-Banner, «Eher hoch»-Hintergrund |
| `--warn` | `#8A5300` | Text auf `--amber-soft` (Kontrast beim Bau messen) |
| `--bad` / `--bad-soft` | `#B0261C` / `#FAE5E2` | Auffällig / Deutlich höher |

Bedeutung: **Grün = gut/weiter, Amber = Achtung/Frist, Rot = Problem.** Das deckt sich mit der Ampel im Vergleich und mit dem Logo. Amber ist nie Fliesstext.

Kontrast (gemessen): Waldgrün auf Creme 10.7:1, Weiss auf Grün 5.1:1, Waldgrün auf Amber 5.9:1.

### Typografie

- **Schibsted Grotesk bleibt** (eigenständig, bereits selbst gehostet). Grössenabhängiges Tracking wie heute; Überschriften `text-wrap: balance`.
- **Geist Mono fällt weg.** Zahlen (CHF, Daten) in Schibsted mit `tabular-nums`. Die Mono-Kicker (`t-label-mono`, 8 Stellen) werden ersetzt.
- Hilfe-Artikel: Lesebreite 65–75 Zeichen.

### Logo und Icons

- `src/components/shell/Logo.tsx`: Zeichen (zwei Häuser) + Wortmarke als Inline-SVG aus den gelieferten Dateien, Wortmarke in `--forest`.
- `src/app/icon.svg` (Zeichen mit Creme-Grund, aus `fairrent-zeichen.svg`) ersetzt `favicon.ico`; `apple-icon.png` (180 px) aus demselben SVG gerendert.
- Die drei gelieferten SVGs liegen zusätzlich unter `public/brand/`.

### Browser-Oberflächen

Textauswahl (`::selection` in `--green-soft`), Caret (`--green`), Fokusring (`--green`, 2 px, Offset 2 px), Unterstreichungs-Offset, `accent-color` für native Steuerelemente – alles aus der Palette.

## Bewegung

**Werkzeuge:** `motion` (Motion for React) mit `LazyMotion` + `domAnimation` für Federn; React `<ViewTransition>` für Seitenwechsel; CSS für einfache Hover-Farben. CSP erlaubt bereits `style-src 'unsafe-inline'`, Motion braucht nichts weiter.

**Federn (Hausstil):** standardmässig kritisch gedämpft (`bounce: 0`, `duration` 0.3–0.4 s). Überschwingen nur nach einer Geste mit Schwung.

**Bausteine:**

1. **Drücken:** Rückmeldung beim *pointer-down* (Skalierung 0.97), bleibt wie heute über `press`.
2. **Magnetische Buttons:** Haupt-Buttons (`variant="primary"`, grosse CTAs) folgen dem Zeiger um höchstens ~6 px, das Label ~1.5× so weit; Rückkehr per Feder. Nur bei `(hover: hover) and (pointer: fine)` und ohne reduzierte Bewegung. Pfeil-Icon rückt bei Hover 3 px nach rechts.
3. **Verlinkte Karten/Zeilen:** heben sich bei Hover um 2 px, Schatten wird tiefer.
4. **Seitenwechsel im Ablauf:** vorwärts gleitet der neue Schritt von rechts herein, zurück von links (gleicher Weg hin und zurück). Andere Navigation: kurzer Crossfade.
5. **Schritt-Anzeige:** Fortschritt füllt sich per Feder; erledigte Schritte erhalten ein Häkchen.
6. **Dialoge:** Handy = Sheet von unten (gleicher Weg raus), Desktop = Skalieren aus 0.96 + Einblenden. Hintergrund dimmt.
7. **Klausel-Details:** beim Wechsel der Klausel blendet das Detail mit kurzem Crossfade über (kein Springen).
8. **Rückmeldung «War das verständlich?»:** nach Klick verwandelt sich die Frage in ein Danke mit Häkchen.

**Signatur-Moment (eins pro Seite, nicht überall):**

- **Startseite:** Das Logo-Zeichen im Hero baut sich beim Laden auf – das amberfarbene Haus gleitet hinter das grüne, die Überlappung färbt sich dunkel. Einmalig, ~0.8 s.
- **Vergleichsergebnis:** zwei Häuser in Logo-Form – Grün = «Mitte ähnlicher Wohnungen», Amber = «Deine Miete». Höhe proportional zur Miete. Beide starten deckungsgleich (= fair) und gleiten dann um den Unterschied auseinander. Je weiter auseinander, desto weniger fair. Darunter die Zahlen wie heute. Die Balken im Diagramm wachsen gestaffelt (20 ms) aus der Grundlinie.

**Reduzierte Bewegung:** keine Verschiebungen, kein Magnet, keine Federn; nur kurze Crossfades (≤200 ms). Inhalte sind sofort sichtbar, nichts bleibt versteckt.

## Seiten und Abläufe

**Shell**
- Kopfzeile: Glas auf Creme, neues Logo, aktiver Navipunkt in `--green-soft`; der Punkt vor «Anfangsmiete anfechten» wird Amber (Frist).
- Tab-Leiste (Handy): aktive Pille `--green-soft`, Icon in `--forest`.
- Footer unverändert im Inhalt, neu eingefärbt.

**Startseite**
- Hero als waldgrünes Band über die ganze Breite: Überschrift in Creme, «fair?» auf Amber, rechts (Desktop) bzw. darunter (Handy) das Schnellvergleich-Formular auf `--paper`. Das animierte Logo-Zeichen sitzt im Kopf der Formularkarte.
- «Neu eingezogen?»-Hinweis bleibt, mit Amber-Akzent statt orangem Rahmen.
- «Was möchtest du tun?»: statt drei gleicher Icon-Karten eine redaktionelle Liste mit drei Zeilen (Titel gross, ein Satz, Meta, Pfeil), getrennt durch Haarlinien. Ganze Zeile klickbar, Pfeil gleitet bei Hover. «Anfechten» trägt das Frist-Badge.
- Mietrecht-Chips und «Lieber mit einem Menschen?» bleiben, neu gestaltet.

**Schritt-Anzeige (alle Abläufe)**
- Ersetzt «SCHRITT 1 VON 2 · ANGABEN» durch benannte Schritte: `● Angaben — ○ Ergebnis` (Vertrag: Hochladen — Vorabcheck — Ergebnis). Aktiver Schritt fett, erledigte mit Häkchen. Die `progressbar`-Semantik und `aria-valuetext` bleiben.

**Miete vergleichen**
- Formular: Zimmer-Auswahl als Segment-Chips mit `--green-soft` für die Auswahl. «Wo finde ich die Nettomiete?»: Markierung in `--amber-soft` statt Limette.
- Ergebnis: Signatur-Häuser oben in der Zusammenfassung, dann Zahlen, dann CTA. Meta-Zeile (3.5 Zimmer · 8004 Zürich …) in Sans statt Mono.

**Vertrag prüfen**
- Upload-Zone: beim Darüberziehen hebt sie sich und der Rahmen wird grün; angenommene Datei mit Häkchen.
- Klausel-Liste: Seitenbalken entfallen; Status als führendes Icon in getönter Kachel; Auswahl = Rahmen `--forest` + Fläche `--green-soft`. Kopf «§ 6 · Sicherheitsleistung» in Sans.

**Anfangsmiete anfechten, Nächste Schritte, Hilfe**
- Neu eingefärbt, Kicker und Seitenbalken entfernt, Frist-Banner in Amber-Familie. Hilfe-Artikel mit Lesebreite.

## Einschränkungen

- Next 16.4 / React 19.3 / Tailwind 4.3; vor Code die Doku in `node_modules/next/dist/docs/` lesen (AGENTS.md).
- CSP in `next.config.ts` unverändert lassen; keine externen Ressourcen.
- Bestehende Tests müssen grün bleiben; wo sich Markup absichtlich ändert, Tests anpassen (Verhalten, nicht Implementierung prüfen).
- `print.css` muss weiter funktionieren (Gesuch drucken).
- Ziel-Breiten: 390, 768, 1024, 1440 px. Keine horizontale Scrollleiste bei 320 px.

## Prüfung

- `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
- Screenshots (Playwright) aller Routen bei 1440 und 390, vorher/nachher.
- Kontraste der neuen Tokens messen; reduzierte Bewegung im Browser emulieren und prüfen, dass nichts versteckt bleibt.
- Tastatur: Tab-Reihenfolge und Fokusring auf Start, Vergleich, Vertrag.

## Dem Umsetzenden überlassen

- Genaue Federwerte innerhalb der genannten Bereiche, genaue Abstände.
- Ob `ViewTransition` die Richtung über `addTransitionType` oder über Routen-Reihenfolge bestimmt.

## Entscheidungen von mir (bitte prüfen)

- Schibsted Grotesk bleibt; Geist Mono fällt weg.
- Amber = Achtung/Frist (auch «Eher hoch», «Prüfen»); Grün = Aktion und «gut».
- Hero als waldgrünes Band (dunkel) statt Creme – stärkster Markenmoment, nur auf der Startseite.
- Das Häuser-Zeichen bekommt genau zwei Auftritte (Start-Hero, Vergleichsergebnis), sonst nur im Logo.
