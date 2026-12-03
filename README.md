# FairRent – Web-App (Etappe 1)

FairRent hilft Mieterinnen und Mietern in der Schweiz, ihre Miete einzuordnen und ihre Rechte wahrzunehmen. Etappe 1 ist ein klickbarer, voll funktionsfähiger Prototyp mit drei Abläufen:

1. **Miete vergleichen** (`/vergleich`) – Nettomiete mit ähnlichen Wohnungen vergleichen (Ampel «Üblich / Eher hoch / Deutlich höher»).
2. **Mietvertrag prüfen** (`/vertrag`) – Vertrag hochladen, Gratis-Vorabcheck, Details mit Erklärung, Gesetzesartikel und Musterbrief.
3. **Anfangsmiete anfechten** (`/anfechtung`) – Frist nach Art. 270 OR berechnen, Voraussetzungen prüfen, Gesuch an die Schlichtungsbehörde vorbereiten und drucken.

Dazu kommen «Nächste Schritte» (`/naechste-schritte`) und die «Mietrecht-Hilfe» (`/hilfe`).

> **FairRent ersetzt keine Rechtsberatung.**

## Voraussetzungen

- Node.js 20.9 oder neuer, npm

## Befehle

```bash
npm install      # Abhängigkeiten installieren
npm run dev      # Entwicklungsserver auf http://localhost:3000
npm test         # alle Tests einmal ausführen (Vitest)
npm run build    # Produktions-Build
npm start        # Produktions-Build starten (nach npm run build)
npm run lint     # ESLint
npm run typecheck
```

## Demo-Datum: `NEXT_PUBLIC_DEMO_TODAY`

Damit die Demo-Werte (Frist bis 01.12.2026, «noch 22 Tage») stabil bleiben, rechnet die App standardmässig mit dem festen Datum **2026-11-09**.

| Wert | Wirkung |
| --- | --- |
| nicht gesetzt | heute = 2026-11-09 (Demo) |
| `2026-11-25` (beliebiges Datum `JJJJ-MM-TT`) | heute = dieses Datum |
| `system` | heute = aktuelles Datum in der Schweiz (Zeitzone Europe/Zurich) |

Ein ungültiger Wert fällt auf das Demo-Datum zurück. Setzen zum Beispiel in `.env.local`:

```bash
NEXT_PUBLIC_DEMO_TODAY=system
```

Variablen mit `NEXT_PUBLIC_` werden beim Build eingebaut: nach einer Änderung den Dev-Server neu starten bzw. neu bauen.

Solange das feste Demo-Datum gilt, ist auch die Uhr ein simulierter Dienst (`clock.isSimulated === true`): Neben jeder Frist steht dann «Beispieldatum: heute = 09.11.2026 – für deine echte Frist zählt das heutige Datum.» **Für Tests mit echten Mieterinnen und Mietern mit `NEXT_PUBLIC_DEMO_TODAY=system` bauen**, sonst rechnet die App Fristen mit dem Demo-Datum.

## Design & Bewegung

- **Farben** aus dem Logo auf weissem Grund, als Tokens in `src/app/globals.css`: Weiss (Grund), Waldgrün `#0A3F36` (eine Farbfläche: Start-Hero und Footer, Haupt-Buttons), Grün `#0E7C66` (Flächen, Fokus), `#0B6655` (grüner Text), Amber `#F2A922` (nur Fläche: «fair?», Fristen – nie Text), kühles Grau-Grün `#F1F5F3` für ruhige Flächen. Struktur über Haarlinien statt Schatten. Bedeutung: Grün = gut/weiter, Amber = Achtung/Frist, Rot = Problem.
- **Hover und Druck** (eine Sprache, `globals.css`): `btn-step` (Buttons 1 px hoch, Druck sinkt), `lift` (verlinkte Karten 2 px), `link-draw` + `.ld` (Linie zeichnet sich unter dem Text), `word-draw` (Navigation), `nudge` (Pfeile 3 px), `tap` (kleine Steuerelemente). 150 ms rein, 120 ms raus, 90 ms Druck. Magnetisch sind nur die drei Hauptaktionen (`magnetic`), max. 4 px.
- **Logo**: `src/components/shell/BrandMark.tsx` (Zeichen, themenfähig) und `Logo.tsx` (mit Wortmarke). Originaldateien in `public/brand/`, App-Icons in `src/app/icon.svg` und `apple-icon.png`.
- **Bewegung**: `src/components/motion/` – Federn (`springs.ts`), magnetische Haupt-Buttons (`Magnetic.tsx`, nur mit Maus), Seitenübergänge (`PageTransition.tsx`, React `<ViewTransition>`; vorwärts von rechts, «Zurück» von links). Jede neue Seite wird in `PageTransition` gehüllt.
- **Reduzierte Bewegung**: Mit «Bewegung reduzieren» im System gibt es keine Verschiebungen, keinen Magnet-Effekt und keine Federn; Seitenwechsel werden zu kurzen Überblendungen, Diagramm und Häuser-Vergleich stehen sofort im Endzustand.

## Was in Etappe 1 simuliert ist

Alle externen Dienste sind Demo-Implementierungen. Es wird nichts gesendet, nichts bezahlt und keine Datei ausgewertet oder gespeichert:

| Dienst | Demo-Verhalten |
| --- | --- |
| `rentData` (Vergleichsmieten) | fest erzeugte Beispielwohnungen (Demo: 146 Wohnungen für 3.5 Zimmer in 8004 Zürich) |
| `clock` (heutiges Datum) | festes Demo-Datum 09.11.2026 (siehe oben); mit `system` echt |
| `contractAnalyzer` (KI-Analyse) | bekommt die gewählte Datei (`{ kind: 'file', file: File }`), liefert aber immer das Ergebnis des Beispielvertrags; bei eigener Datei klar beschriftet als «Beispielergebnis – deine Datei wurde im Testmodus nicht ausgewertet». Der Dateiinhalt wird nie gelesen, hochgeladen oder gespeichert. Die Datei liegt nur im Arbeitsspeicher des Tabs: nach einem Neuladen bittet die App, den Vertrag nochmals hochzuladen. |
| `payment` (TWINT, Karte, PostFinance, Rechnung) | meldet sofort «bezahlt» (die Schnittstelle kennt auch `{ status: 'redirect', url }` für Zahlungen auf der Seite des Anbieters) |
| `expertReview` (Fachperson) | wird nach der Zahlung von «Details + Fachperson» automatisch angefragt; meldet «angefragt» mit Antwortdatum (2 Werktage) |
| `reminders` (Fristerinnerung) | berechnet nur die Erinnerungsdaten |

Neben jeder Aktion, deren Dienst simuliert ist, erscheint ein Testmodus-Hinweis. Eingaben bleiben nur im Browser (`sessionStorage`) und sind nach dem Schliessen des Tabs weg. Angaben von der Startseite gehen über den URL-Teil nach `#` an `/vergleich` und erreichen deshalb nie den Server.

## Annahmen im Prototyp (vom Team zu prüfen)

- **Fachperson auf der Ergebnisseite:** Wer nur «Details» bezahlt hat, kann auf `/vertrag/ergebnis` über «+ CHF 20.–» eine Fachperson anfragen. Das öffnet die Anfrage ohne Zahlung; der Dialog sagt: «Preis: CHF 20.– – verrechnet wird erst, wenn die Fachperson den Auftrag bestätigt.» Wie die spätere Verrechnung genau läuft, ist offen.
- **Depot:** Höchstens drei Monatszinse (Art. 257e Abs. 2 OR); die App rechnet vorsichtig mit der Miete inklusive Nebenkosten (Beispielvertrag: 3 × CHF 2'370 = CHF 7'110), damit der Anspruch nie zu hoch angegeben wird.
- **Rechtliche Texte** (Artikel, Klausel-Erklärungen, Musterbrief, Gesuch) sind sorgfältig formuliert, aber nicht juristisch geprüft. **Rechtliche Texte vor Tests von einer Fachperson prüfen lassen.**

## Echte Dienste anschliessen (Austauschstelle)

`src/services/index.ts` ist die **einzige** Stelle, an der Dienste erzeugt werden. Seiten und Komponenten importieren nur `services` von dort.

1. Neue Klasse schreiben, die das passende Interface aus `src/services/types.ts` erfüllt (z. B. `RentDataSource`, `ContractAnalyzer`, `PaymentProvider`).
2. Dort `readonly isSimulated = false` setzen.
3. In `src/services/index.ts` die Demo-Klasse durch die neue ersetzen, z. B. `payment: new TwintPayment(...)`.

Jeder Dienst hat `isSimulated` – auch die Uhr (`FixedClock` simuliert, `SystemClock` echt). Ist ein Dienst echt (`false`), verschwinden seine Testmodus-Hinweise und die Testmodus-Texte (z. B. «deine Datei bleibt auf deinem Gerät») automatisch – sonst muss nichts geändert werden.

### Wie ein echter Dienst gebaut wird

Die Seiten laufen im Browser. Ein echter Dienst darf deshalb **keine Schlüssel und keine Anbieter-SDKs im Browser** haben:

- **Die eigentliche Arbeit läuft als Server-Route** unter `src/app/api/…/route.ts` (z. B. `src/app/api/analyze/route.ts` für die KI-Analyse, `src/app/api/pay/route.ts` für die Zahlung). Dort liegen Schlüssel, Anbieter-SDK und die Prüfung der Eingaben.
- **Die Klasse in `src/services/` ruft nur `fetch('/api/…')` auf** und übersetzt die Antwort in die Typen aus `types.ts`. Beispiel: `HttpContractAnalyzer.precheck(i)` schickt `i.file` als `FormData` an `/api/analyze`.
- **Schlüssel nie in `NEXT_PUBLIC_*`-Variablen** – diese werden in den Browser-Code eingebaut und sind für alle lesbar. Schlüssel gehören in normale Umgebungsvariablen, die nur die Server-Route liest.
- **Module mit SDK oder Schlüssel mit `import "server-only";` beginnen**, damit ein versehentlicher Import aus einer Seite den Build abbrechen lässt.
- **Zahlungen mit Weiterleitung** (TWINT, PostFinance): `pay()` gibt `{ status: 'redirect', url }` zurück, die Oberfläche leitet weiter. Dafür braucht es eine **Rückkehrseite** (z. B. `/zahlung/zurueck`), die beim Server nachfragt, ob wirklich bezahlt wurde, und erst dann freischaltet.
- Einen Content-Security-Policy-Eintrag für neue Ziele braucht es nicht, solange der Browser nur `/api/…` auf der eigenen Domain aufruft.

Weitere Voraussetzungen für echte Nutzerdaten: [`docs/etappe-2-voraussetzungen.md`](docs/etappe-2-voraussetzungen.md).

## Ordnerstruktur

```
src/
  app/          Seiten (Next.js App Router): /, /vergleich, /vertrag, /anfechtung, /naechste-schritte, /hilfe
  components/   UI-Bausteine (ui/), App-Rahmen (shell/) und Teile der drei Abläufe (rent/, contract/, challenge/)
  content/      Texte der Mietrecht-Hilfe
  domain/       reine Fachlogik ohne React: Geldbeträge, Daten, Mietvergleich, Frist, Anfechtung, Gesuch, Vertragsregeln
  services/     Schnittstellen und Demo-Implementierungen der externen Dienste (Austauschstelle index.ts)
  state/        Ablauf-Zustand (FlowProvider, sessionStorage mit Rückfall auf Arbeitsspeicher)
docs/           Spezifikation und Design-Vorlagen (PNG-Export aus Figma)
```

## Technik

Next.js (App Router), React, TypeScript, Tailwind CSS, Vitest mit Testing Library. Schriften werden beim Build selbst gehostet; Sicherheits-Header (u. a. Content-Security-Policy) stehen in `next.config.ts`.
