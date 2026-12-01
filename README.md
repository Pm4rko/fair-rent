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

## Was in Etappe 1 simuliert ist

Alle externen Dienste sind Demo-Implementierungen. Es wird nichts gesendet, nichts bezahlt und keine Datei ausgewertet oder gespeichert:

| Dienst | Demo-Verhalten |
| --- | --- |
| `rentData` (Vergleichsmieten) | fest erzeugte Beispielwohnungen (Demo: 146 Wohnungen für 3.5 Zimmer in 8004 Zürich) |
| `contractAnalyzer` (KI-Analyse) | liefert immer das Ergebnis des Beispielvertrags; bei eigener Datei klar beschriftet als «Beispielergebnis – deine Datei wurde im Testmodus nicht ausgewertet». Der Dateiinhalt wird nie gelesen. |
| `payment` (TWINT, Karte, PostFinance, Rechnung) | meldet sofort «bezahlt» |
| `expertReview` (Fachperson) | meldet «angefragt» mit Antwort innert 2 Werktagen |
| `reminders` (Fristerinnerung) | berechnet nur die Erinnerungsdaten |

Neben jeder Aktion, deren Dienst simuliert ist, erscheint ein Testmodus-Hinweis. Eingaben bleiben nur im Browser (`sessionStorage`) und sind nach dem Schliessen des Tabs weg.

## Echte Dienste anschliessen (Austauschstelle)

`src/services/index.ts` ist die **einzige** Stelle, an der Dienste erzeugt werden. Seiten und Komponenten importieren nur `services` von dort.

1. Neue Klasse schreiben, die das passende Interface aus `src/services/types.ts` erfüllt (z. B. `RentDataSource`, `ContractAnalyzer`, `PaymentProvider`).
2. Dort `readonly isSimulated = false` setzen.
3. In `src/services/index.ts` die Demo-Klasse durch die neue ersetzen, z. B. `payment: new TwintPayment(...)`.

Jeder Dienst hat `isSimulated`. Ist ein Dienst echt (`false`), verschwinden seine Testmodus-Hinweise automatisch – sonst muss nichts geändert werden.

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
