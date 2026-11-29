# FairRent Web-App – Etappe 1 (Design)

Stand: 29.11.2026 · Schulprojekt M245 (gbssg.ch), Gruppe Noël, Younes, Tino, Marko

## Absicht und Warum

FairRent hilft Mietenden in der Schweiz, die ihre Rechte kaum kennen: Miete mit ähnlichen Wohnungen vergleichen, Mietvertrag auf auffällige Klauseln prüfen, eine zu hohe Anfangsmiete innert 30 Tagen anfechten. In M241 wurde ein Figma-Klickprototyp mit 10 Personen getestet; die Erkenntnisse sind im Figma-File **«FairRent Final»** umgesetzt (Figma-Datei `fmP3ElvG6n0soCtXtxD4Og`, Seiten «Desktop», «Handy», «Komponenten», «Änderungen & Annahmen»).

In M245 wird daraus eine **ausgiebige, möglichst funktionierende Web-App** für Nutzertests und den Pitch (14.–18.12.2026). Etappe 1 baut alle Hauptseiten mit dem Design-System und alles, was ohne echte externe Dienste sinnvoll funktionieren kann. Was noch simuliert ist, muss **später austauschbar sein, ohne die Oberfläche neu zu bauen**.

## Ziele

1. Alle 11 Screens aus «FairRent Final» als Web-App, ein Code für Handy und Desktop (responsive).
2. Design-System als Code: Farben, Typo-Skala, Radien, Schatten und Komponenten entsprechen Figma.
3. Echt funktionierend in Etappe 1:
   - Mietvergleich: Formular → Berechnung von Mitte (Median), Abweichung in CHF und %, Anteil günstigerer Wohnungen, Ampel (Üblich / Eher hoch / Deutlich höher), Verteilung als Diagramm – auf Basis eines Beispiel-Datensatzes.
   - Fristrechner: aus Mietbeginn die Anfechtungsfrist (30 Tage, Art. 270 OR) und «noch X Tage»; Frist-Hinweise erscheinen nur, wenn die Frist läuft.
   - Anfechtungs-Ablauf: Voraussetzungen aus den eigenen Angaben (Nettomiete, Vormiete), Gesuch-Text automatisch ausgefüllt, als PDF über die Druckfunktion des Browsers.
   - Angaben bleiben über alle Seiten erhalten (nur im Browser, Session).
   - Mietrecht-Hilfe mit echten Artikelseiten (mind. «Anfangsmiete anfechten», «Depot»).
4. Simuliert, aber hinter austauschbaren Schnittstellen: Vertragsprüfung (Beispielvertrag), Bezahlen, Fachperson-Anfrage, Erinnerung per E-Mail.
5. Barrierefrei (WCAG 2.1 AA), Tap-Flächen ≥ 44 px, schnell, sicher.

## Nicht-Ziele (Etappe 1)

- Kein Login, keine Benutzerkonten, keine Datenbank.
- Keine echte Zahlung, kein echter E-Mail-Versand, keine echte KI-Analyse.
- Keine Speicherung von Personendaten auf einem Server.
- Kein Deployment-Setup über ein Grundgerüst hinaus (Vercel-fähig, aber nicht live geschaltet).

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es läuft)

- Demo-Code, der beim Einbau echter Dienste weggeworfen werden muss.
- Demo-Hinweise als Balken im Header oder auf jeder Seite (ausdrücklich nicht gewünscht).
- «KI-Template-Look»: Karten-Suppe, bunte Badges überall, generische Hero-Pills.
- Hochgeladene Verträge verlassen den Browser.
- Falsche Rechtsangaben. Im Zweifel vorsichtig formulieren und «keine Rechtsberatung» im Footer.

## Rahmenbedingungen

- Sprache Deutsch (Schweiz), kein ß, Anführungszeichen «».
- Datum im Demo-Fall: «heute» = 09.11.2026, Mietbeginn 01.11.2026 → noch 22 Tage. In der App wird «heute» über eine Uhr-Abstraktion gesetzt (Demo-Datum per Konfiguration, sonst Systemdatum), damit Tests und Pitch reproduzierbar sind.
- Zahlen im Demo-Fall: 3.5 Zimmer, 8004 Zürich, Nettomiete CHF 2'150, Mitte CHF 1'920, 146 ähnliche Wohnungen, Vormiete CHF 1'890 (+13.8 %). Der Beispiel-Datensatz muss diese Werte ergeben.
- Preise (Annahmen aus Figma): Vorabcheck gratis, Details CHF 19.–, Fachperson + CHF 20.– (Total 39.–), Begleitung Anfechtung CHF 49.–.
- Zeit bis zum Pitch: gut zwei Wochen.

## Ansätze (entschieden)

| Ansatz | Vorteil | Nachteil |
|---|---|---|
| **Next.js (App Router) + TypeScript + Tailwind** – gewählt | KI und echte Daten kommen später als Server-Route in denselben Code; gratis auf Vercel | etwas schwerer als nötig für Etappe 1 |
| Vite + React | am schlanksten | für KI braucht es später einen separaten Server |
| Astro | sehr schnell für Webseiten | passt schlecht zu App-Abläufen mit Zustand |

Gewählt von uns (Claude), vom Team bestätigt: Next.js, weil die KI-Etappe sonst einen Umbau braucht.

## Architektur (vom Team gewünschte Eigenschaft: Demo später austauschbar)

```
src/
  app/                    Seiten (Routen) – nur Darstellung und Ablauf
  components/ui/          Design-System-Komponenten (Button, Chip, Badge, Field, Option, Notice, Stepper, ListRow, FristBanner, Dialog/Sheet, Nav, TabBar)
  components/…            Seiten-Bausteine (Diagramm, Vergleich-Karte, …)
  domain/                 reine Logik, ohne React, mit Tests
    rent/                 Vergleich: Median, Anteil, Ampel, Histogramm
    deadline/             Fristrechner
    challenge/            Anfechtung: Voraussetzungen, Gesuch-Text
    contract/             Typen für Klauseln, Funde, Regeln (z. B. Depot ≤ 3 Monatsmieten)
  services/               Schnittstellen + Implementierungen
    rent-data.ts          interface RentDataSource  → DemoRentDataSource (JSON)
    contract-analyzer.ts  interface ContractAnalyzer → DemoContractAnalyzer
    payment.ts            interface PaymentProvider → DemoPaymentProvider
    expert-review.ts      interface ExpertReviewService → DemoExpertReview
    reminders.ts          interface ReminderService → DemoReminderService
    clock.ts              interface Clock → FixedClock (Demo) / SystemClock
    index.ts              EINZIGE Stelle, die Implementierungen auswählt (per Umgebungsvariable)
  state/                  Ablauf-Zustand (React Context + sessionStorage)
  content/                Rechtstexte und Artikel als Daten
```

Regeln:
- Seiten sprechen nur mit `services/index.ts` und `domain/`, nie direkt mit einer Demo-Implementierung.
- Jede Service-Implementierung meldet `isSimulated: boolean`. Die Oberfläche zeigt den Testmodus-Hinweis (z. B. «Testmodus – es wird nichts belastet») **nur**, wenn der jeweilige Service simuliert ist. Echter Service eingesteckt → Hinweis verschwindet ohne UI-Änderung.
- Services sind asynchron (Promise), auch wenn die Demo sofort antwortet, damit echte Netzwerk-Aufrufe später ohne Signaturänderung passen. Lade- und Fehlerzustände werden in der UI schon jetzt gebaut.
- Upload: Datei wird im Browser auf Typ (PDF, JPG, PNG, HEIC) und Grösse (≤ 20 MB) geprüft; der Demo-Analyzer liest sie nicht und verschickt sie nirgends.

## Seiten (Routen)

| Figma | Route | Funktioniert |
|---|---|---|
| 01 Start | `/` | Vergleich-Formular (schreibt in den Zustand, weiter zu Angaben/Ergebnis), Shortcut «Neu eingezogen?», Aufgaben-Karten |
| 02 Vergleich – Angaben | `/vergleich` | Validiertes Formular: PLZ/Ort, Zimmer (Chips), Nettomiete, Mietbeginn (optional) |
| 03 Vergleich – Ergebnis | `/vergleich/ergebnis` | Berechnetes Ergebnis, Diagramm, Frist-Banner (nur wenn Frist läuft) |
| 04 Vertrag – Hochladen | `/vertrag` | Datei wählen/ziehen oder Beispielvertrag |
| 05 Vertrag – Vorabcheck | `/vertrag/vorabcheck` | Anzahl Funde (vom Analyzer), Umfang- und Zahlungsart-Auswahl, Bezahlen (simuliert) |
| 06 Vertrag – Ergebnis | `/vertrag/ergebnis` | Klauseln, Detail, Musterbrief, Fachperson, Löschen |
| 07 Nächste Schritte | `/naechste-schritte` | nach Dringlichkeit, Frist-abhängig |
| 08 Anfechtung – Prüfen | `/anfechtung` | Voraussetzungen aus Angaben; fehlende Angaben (z. B. Vormiete) direkt hier erfassbar |
| 09 Anfechtung – Gesuch | `/anfechtung/gesuch` | Gesuch aus Angaben, Einreichungsart, PDF über Drucken |
| 10 Anfechtung – Bereit | `/anfechtung/bereit` | Ablauf, Erinnerung (simuliert) |
| 11 Mietrecht-Hilfe | `/hilfe`, `/hilfe/[thema]` | Themen, Artikel, häufige Fragen |

Overlays aus Figma werden zu Dialogen (Desktop zentriert, Handy als Bottom-Sheet), per Tastatur bedienbar, Fokus-Falle, Escape schliesst. Funktionen, die es in Etappe 1 nicht gibt (z. B. Suche, Nebenkosten-Artikel), sind nicht klickbar oder führen zu einer ehrlichen «Folgt bald»-Seite – kein «Nicht im Prototyp»-Overlay.

Direkter Weg zur Anfechtung (Testbefund M241): Shortcut auf Start, Aufgaben-Karte, Menüpunkt/Tab «Anfechten», Frist-Banner auf Ergebnis und nächsten Schritten. Wer `/anfechtung` direkt öffnet ohne vorherigen Vergleich, kann Mietbeginn, Nettomiete und Vormiete dort eingeben.

## Design

- Quelle der Wahrheit: Figma «FairRent Final», Seite «Komponenten» (Farb-Variablen `color/*`, 18 Textstile, Effekt-Stile `Elevation/Card`, `Elevation/Float`, `Material/Bar`).
- Schriften: Schibsted Grotesk (Text), Geist Mono (Zahlen, Labels) über `next/font`.
- Icons: Lucide (`lucide-react`), wie in Figma.
- Handy: Tab-Leiste unten (Start, Vergleich, Vertrag, Anfechten, Hilfe), durchscheinend mit Blur, Safe-Area. Desktop: Navigation oben mit 4 Punkten + «Fachperson fragen».
- **Kein Demo-Balken** im Header. Footer: «FairRent ersetzt keine Rechtsberatung.»
- Bewegung: kurze, unterbrechbare Übergänge; `prefers-reduced-motion` respektiert. Keine Scroll-Effekte.
- Karten mit Schatten statt Rahmen + Schatten; Preise als Text, Badges nur für Status/Frist.

## Qualität

- Domain-Logik testgetrieben (Vitest): Median, Ampel-Grenzen, Fristrechner (inkl. Monats-/Jahreswechsel, abgelaufene Frist), Gesuch-Text, Depot-Regel.
- Typecheck und Lint ohne Fehler, `next build` erfolgreich.
- Sicherheit: keine Geheimnisse im Client, Security-Header (CSP, Referrer-Policy, X-Content-Type-Options, Permissions-Policy), keine externen Requests ausser Schriften (über `next/font` selbst gehostet), Eingaben validiert.
- Barrierefreiheit: semantische Elemente, Labels, Fokus sichtbar, Kontrast ≥ 4.5:1, Diagramm mit Textalternative.

## Fachliche Regeln (Entscheide von Claude, vom Team zu prüfen)

**Figma-Zugriff.** Der Haupt-Agent hat Figma-Zugriff. Für Sub-Agenten werden alle Screens als PNG nach `docs/design/` exportiert (Desktop und Handy, inkl. Overlays); diese Bilder plus dieses Dokument sind die Vorlage. Die Seite «Änderungen & Annahmen» ist in diesem Dokument unter «Rahmenbedingungen» und «Fachliche Regeln» zusammengefasst.

**Ampel (Mietvergleich).** Massgebend ist die Abweichung von der Mitte (Median) in Prozent:
- ≤ +10 % → «Üblich»
- > +10 % bis ≤ +25 % → «Eher hoch»
- > +25 % → «Deutlich höher»
Demo: CHF 2'150 vs. 1'920 = +12 % → «Eher hoch» (passt zu den Zonen im Figma-Diagramm). Zusätzlich wird «X von 10 ähnlichen Wohnungen sind günstiger» aus dem Anteil berechnet (gerundet). Unterhalb der Mitte: Text «günstiger als die Mitte», Ampel «Üblich».

**Ähnliche Wohnungen.** Gleiche Region (Demo: PLZ-Gruppe nach den ersten zwei Ziffern), gleiche Zimmerzahl ±0.5. Mindestens 20 Vergleichswohnungen, sonst ehrliche Meldung «zu wenig Daten für diese Region».

**Fristrechner (Art. 270 Abs. 1 OR).** Die Frist läuft 30 Tage ab Übernahme der Wohnung; die App fragt «Mietbeginn / Einzug (Übergabe)». Fristende = Übergabe + 30 Tage (01.11.2026 → 01.12.2026). «noch X Tage» = Fristende − heute (09.11.2026 → 22). Fällt das Fristende auf ein Wochenende, wird es **nicht** verschoben; stattdessen der Hinweis «Reiche sicherheitshalber vorher ein». Mietbeginn in der Zukunft → «Die Frist beginnt mit der Übergabe am …». Frist abgelaufen → kein Frist-Banner, Anfechtungsseite erklärt, dass die Frist vorbei ist, und verweist auf Beratung.

**Voraussetzungen Anfechtung (Art. 270 Abs. 1 OR).** Die App prüft zwei Gründe:
- b) Erhebliche Erhöhung gegenüber der Vormiete: ab **+10 %** gilt die Faustregel «Anfechtung möglich» (Formulierung: «deutlich höher als die Vormiete – ein möglicher Grund»). Unter 10 %: «eher kein Grund aus der Vormiete».
- a) Zwangslage (persönliche Notlage oder Wohnungsmangel am Ort): als Ja/Nein-Frage. Für Gemeinden mit Formularpflicht (Demo: Kanton Zürich) Hinweis, dass dort Wohnungsmangel herrscht.
Fehlt die Vormiete: Hinweis, dass sie auf dem amtlichen Formular steht (Formularpflicht u. a. im Kanton Zürich); ohne Formular → Beratung empfehlen.
Die App sagt nie «du gewinnst», sondern «Anfechtung möglich», und die Entscheidung liegt bei der Schlichtungsbehörde.

**Gesuch.** Vorlage-Text wie in Figma (Seite 09). Adressat: «Schlichtungsbehörde in Mietsachen» am Ort der Wohnung; für Demo-PLZ (Stadt Zürich 80xx) «des Bezirks Zürich», sonst allgemein «am Ort der Wohnung» mit Hinweis, die zuständige Stelle zu prüfen. Platzhalter für Name/Adresse bleiben, wenn nicht erfasst.

**Eigener Upload im Testmodus.** Ist der `ContractAnalyzer` simuliert und lädt jemand eine eigene Datei hoch, zeigt die App das Ergebnis des Beispielvertrags **klar beschriftet**: «Beispielergebnis – deine Datei wurde im Testmodus nicht ausgewertet». Die Schnittstelle nimmt `{ kind: 'sample' } | { kind: 'file', file: File }` entgegen und gibt `PrecheckResult`/`Analysis` mit `source: 'sample' | 'analyzed'` zurück.

## Dem Builder überlassen

- Ordnernamen im Detail, Wahl einer kleinen Validierungs-Bibliothek, Aufteilung der Komponenten.
- Konkreter Beispiel-Datensatz (muss die Demo-Zahlen oben ergeben; weitere PLZ dürfen plausibel generiert werden, gekennzeichnet als Beispieldaten im Code).
- Inhalte weiterer Mietrecht-Artikel (vorsichtig formuliert, mit Gesetzesartikel).
