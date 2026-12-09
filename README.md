# FairRent – Web-App (Etappe 1)

FairRent hilft Mieterinnen und Mietern in der Schweiz, ihre Miete einzuordnen und ihre Rechte wahrzunehmen. Die App hat drei Abläufe:

1. **Miete vergleichen** (`/vergleich`) – Zimmerzahl und Nettomiete eingeben; eine Schweizer Karte zeigt für jeden Kanton, wie die Miete zum BFS-Durchschnitt steht (Ampel «Üblich / Eher hoch / Deutlich höher»).
2. **Mietvertrag prüfen** (`/vertrag`) – Vertrag hochladen (PDF oder Fotos); die KI prüft ihn gratis und zeigt auffällige Klauseln mit Erklärung, Gesetzesartikel und Musterbrief. Auf Wunsch prüft eine Fachperson nach (CHF 29.–).
3. **Miete anfechten** (`/anfechtung`) – Anfangsmiete (Art. 270 OR) oder Mietzinserhöhung (Art. 270b OR): Frist berechnen, Voraussetzungen prüfen, Vergleichswohnungen sammeln, Gesuch an die Schlichtungsbehörde vorbereiten und drucken. Auf Wunsch übernimmt FairRent die Begleitung (CHF 49.–).

Dazu kommen «Nächste Schritte» (`/naechste-schritte`), die «Mietrecht-Hilfe» (`/hilfe`), Beratungsstellen aller Kantone (`/beratung`), Spenden (`/spenden`), «Über uns» (`/ueber-uns`), Quellen (`/quellen`), Konten (`/anmelden`, `/registrieren`, `/konto`), «Miete teilen» (`/miete-teilen`) und die rechtlichen Seiten (`/datenschutz`, `/nutzungsbedingungen`, `/cookies`).

> **FairRent ersetzt keine Rechtsberatung.**

## Voraussetzungen

- Node.js 24 oder neuer, npm

## Erster Start

```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local – dann BETTER_AUTH_SECRET setzen (Befehl steht in der Datei)
npm run db:migrate             # legt data/fairrent.db mit allen Tabellen an
npm run dev                    # http://localhost:3000
```

## Befehle

```bash
npm install      # Abhängigkeiten installieren
npm run dev      # Entwicklungsserver auf http://localhost:3000
npm test         # alle Tests einmal ausführen (Vitest)
npm run build    # Produktions-Build
npm start        # Produktions-Build starten (nach npm run build)
npm run lint     # ESLint
npm run typecheck
npm run db:migrate   # Datenbank-Migrationen aus drizzle/ anwenden
npm run db:generate  # nach Änderungen an src/server/schema.ts eine neue Migration erzeugen
npm run data:rents   # BFS-Tabelle aus data/raw/ neu in src/data/bfs-rents-2024.json umwandeln
npm run data:map     # Kantonsgrenzen von swisstopo laden und src/data/cantons-map.json neu erzeugen
```

## Umgebungsvariablen

Vorlage: `.env.example`. Echte Werte gehören in `.env.local` (nicht versioniert) bzw. in die Einstellungen des Hosters.

| Variable | Zweck |
| --- | --- |
| `BETTER_AUTH_SECRET` | Schlüssel für Sitzungen, mindestens 32 zufällige Zeichen. Ohne ihn meldet `npm run build` einen Fehler von Better Auth, der Build läuft aber durch; **in Produktion ist er Pflicht.** |
| `BETTER_AUTH_URL` | Öffentliche Adresse der App, lokal `http://localhost:3000` |
| `DATABASE_URL` | libSQL/SQLite. Standard `file:data/fairrent.db`; in Produktion ein libSQL-Server (z. B. Turso, Region EU) |
| `DATABASE_AUTH_TOKEN` | Token für den libSQL-Server (lokal leer) |
| `NEXT_PUBLIC_DEMO_TODAY` | Demo-Datum, siehe unten |
| `NEXT_PUBLIC_PREVIEW` | `1` nur für die statische Vorschau, siehe unten |

## Konten

- **Anmeldung** mit E-Mail und Passwort (Better Auth, `src/server/auth.ts`). Passwort mindestens 10 Zeichen, Sitzung 30 Tage, Cookie `HttpOnly` und `SameSite=Lax`, höchstens 30 Anfragen pro Minute. Fehlermeldungen verraten nie, ob eine E-Mail-Adresse schon ein Konto hat.
- **Was ein Konto speichert** (`src/server/schema.ts`): den Stand der Abläufe (damit er auf jedem Gerät weitergeht), die Fristerinnerung und das Jahr, in dem die Miete zuletzt geteilt wurde. Ohne Konto bleibt alles nur im Browser.
- **Konto löschen** unter `/konto`: entfernt Konto, Sitzungen, gespeicherten Stand und Erinnerung. Geteilte Mieten bleiben, weil sie ohne Bezug zur Person gespeichert sind.
- **E-Mails** (Bestätigung, Passwort zurücksetzen) laufen über den `mailer` in `src/server/auth.ts`. Solange er simuliert ist, wird nichts verschickt und die E-Mail-Bestätigung ist ausgeschaltet; im Entwicklungsmodus steht der Link im Terminal. Mit einem echten Mailer (`isSimulated = false`) wird die Bestätigung automatisch Pflicht.

## KI-Vertragsprüfung

Eigene Verträge (ein PDF oder bis zu 10 Fotos) prüft `/api/vertrag/analyse` mit Gemma 4 auf Cloudflare Workers AI (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_TOKEN`). Ablauf in `src/server/contract/`:

1. `guard.ts`: Dateien anhand der Bytes prüfen (PDF, JPEG, PNG), höchstens 4 MB, 10 Prüfungen pro Stunde und IP.
2. `check.ts`: PDF-Text mit `unpdf` lesen; Fotos liest das Modell (ohne «Nachdenken», ist schneller). `redact.ts` schwärzt Namen, Adressen, Telefon, E-Mail, IBAN und AHV-Nummer.
3. Prüfung gegen den Wortlaut von OR Art. 253–273c und VMWG Art. 1–21 (`src/data/mietrecht.json`, von fedlex), Antwort als JSON-Schema.
4. `review.ts`: Jeder zitierte Artikel muss im Gesetzestext existieren, sonst wird er verworfen; das Depot rechnet der Code nach (Art. 257e Abs. 2 OR).

Nichts wird gespeichert. «Mit Beispielvertrag testen» schickt das verlinkte PDF `public/beispielvertrag.pdf` (fiktiver Formularvertrag aus St. Gallen) genauso an die KI; fällt sie aus, erscheint das vorbereitete Beispielergebnis. Die statische Vorschau nutzt weiter die Demo. Modellvergleich: `docs/ki-modellvergleich.md`.

## Miete teilen

Unter `/miete-teilen` teilen angemeldete Personen Kanton, Zimmerzahl, Nettomiete und das Jahr des Mietbeginns – ohne Bezug zum Konto (`src/server/community.ts`). Pro Person zählt eine Miete pro Jahr. Auf der Karte erscheint der Median erst ab 10 Mieten pro Kanton und Zimmerzahl.

## Daten

- **Mietpreise:** Bundesamt für Statistik, T 09.03.03.01, Strukturerhebung 2024: durchschnittliche Nettomiete aller bewohnten Miet- und Genossenschaftswohnungen nach Kanton und Zimmerzahl. Halbe Zimmer liegen zwischen zwei Klassen (3½ = Mittel aus 3 und 4). Werte, die das BFS nicht publiziert, zeigt die Karte grau und ohne Bewertung.
- **Kantonsgrenzen:** swisstopo, swissBOUNDARIES3D, vereinfacht zu SVG-Pfaden.
- Herkunft, Lizenz und Aufbereitung: [`data/raw/README.md`](data/raw/README.md). Beide Quellen sind Open Government Data mit Quellenangabe; sie steht im Footer und unter der Karte.

## Statische Vorschau: `NEXT_PUBLIC_PREVIEW`

Für eine Vorschau ohne Server (statischer Export) mit `NEXT_PUBLIC_PREVIEW=1` bauen. Anmelden, Registrieren, Passwort-Seiten und «Miete teilen» zeigen dann «In der Vorschau nicht verfügbar – lokal mit npm run dev testen.», und die App fragt nie nach einer Sitzung. Alles andere funktioniert wie gewohnt.

**GitHub Pages:** `npm run build:pages` baut diese Vorschau als statischen Export nach `out/` (Basis-Pfad `/fair-rent`, API-Routen werden für den Build beiseitegelegt, Server-Actions durch Gast-Stubs aus `src/lib/preview-stubs/` ersetzt). Der Workflow `.github/workflows/pages.yml` testet, baut und veröffentlicht bei jedem Push auf `main` nach https://pm4rko.github.io/fair-rent/. Einmalig nötig: Settings → Pages → Source: GitHub Actions.

## Demo-Datum: `NEXT_PUBLIC_DEMO_TODAY`

Die App rechnet Fristen mit dem heutigen Datum in der Schweiz (Zeitzone Europe/Zurich). Für eine Demo mit festen Werten lässt sich ein Datum vorgeben.

| Wert | Wirkung |
| --- | --- |
| nicht gesetzt, `system` oder ungültig | heute = aktuelles Datum in der Schweiz |
| `2026-11-09` (beliebiges Datum `JJJJ-MM-TT`) | heute = dieses Datum (Demo) |

Die Tests setzen `2026-11-09` fest (`vitest.config.ts`), damit sie unabhängig vom Tag laufen. Für eine Demo zum Beispiel in `.env.local`:

```bash
NEXT_PUBLIC_DEMO_TODAY=2026-11-09
```

Variablen mit `NEXT_PUBLIC_` werden beim Build eingebaut: nach einer Änderung den Dev-Server neu starten bzw. neu bauen.

Ist ein festes Datum gesetzt, ist die Uhr ein simulierter Dienst (`clock.isSimulated === true`): Neben jeder Frist steht dann «Beispieldatum: heute = … – für deine echte Frist zählt das heutige Datum.» **Für Tests mit echten Mieterinnen und Mietern kein Datum setzen.**

## Design & Bewegung

- **Farben**: zwei Markenfarben tragen alles, als Tokens in `src/app/globals.css`: Grün `#2BAD50` (Hero, Haupt-Buttons, Footer, «üblich») und Gelb `#FFF59D` (Hervorhebung, Fristen, «eher hoch»), auf Weiss, Text in Tinte `#152619`. Dazu nur Tönungen davon (`green-soft`, `yellow-soft`), `#1D7635` für grünen Text auf Weiss, und Rot ausschliesslich für «deutlich höher» bzw. Probleme. Grün und Gelb sind nie Text auf Weiss.
- **Schrift**: TeX Gyre Heros, ein freier Helvetica-Nachbau (GUST Font License, `src/app/fonts/`), selbst gehostet über `next/font/local`, damit auch Windows Helvetica statt Arial zeigt. Zwei Schnitte: Regular (bis 500) und Bold (ab 600).
- **Hover und Druck** (eine Sprache, `globals.css`): `btn-step` (Buttons 1 px hoch, Druck sinkt), `lift` (verlinkte Karten 2 px), `link-draw` + `.ld` (Linie zeichnet sich unter dem Text), `word-draw` (Navigation), `nudge` (Pfeile 3 px), `tap` (kleine Steuerelemente). 150 ms rein, 120 ms raus, 90 ms Druck. Magnetisch sind nur die drei Hauptaktionen (`magnetic`), max. 4 px.
- **Logo**: `src/components/shell/BrandMark.tsx` (Zeichen, themenfähig) und `Logo.tsx` (mit Wortmarke). Originaldateien in `public/brand/`, App-Icons in `src/app/icon.svg` und `apple-icon.png`.
- **Kantonsseiten** (`src/app/mieten/[kanton]`): ein Klick auf die Karte der Startseite öffnet den Kanton mit allen Zimmerklassen im Vergleich zur Schweiz (BFS 2024) und einem Link zum Vergleich mit vorausgewähltem Kanton.
- **Genauerer Vergleich** (`src/domain/rent/compare.ts`, `referenceRent`): Vergleichswert = BFS-Durchschnitt für Zimmerzahl und Kanton × (Wohnfläche ÷ typische Fläche dieser Zimmerzahl)^0.6 × Faktor der Bezugsdauer im Kanton. Die typische Fläche ist Durchschnittsmiete ÷ Miete pro m² (T 09.03.03.05); 0.6 ist die Flächenelastizität bei gleicher Zimmerzahl aus hedonischen Mietpreismodellen der Schweiz (0.54–0.63); der Bezugsdauer-Faktor kommt aus T 09.03.03.64 (neuer Vertrag, Neubau, 2–5 … über 20 Jahre). So zählen Zimmer, Fläche und Mietdauer gemeinsam. Das Ergebnis zeigt jeden Schritt unter «So haben wir gerechnet». Fehlt ein BFS-Wert, fällt nur dieser Schritt weg.
- **Ampel im Ergebnis** (`src/components/rent/TrafficScale.tsx`): grün bis +10 %, gelb bis +25 %, rot darüber, mit Durchschnitt und deiner Miete.
- **3D-Wohnung im Start-Hero** (`src/components/home/FlatHero.tsx`): ein in Blender gebautes 3½-Zimmer-Modell mit eingebackenem Licht; beim Scrollen fliegt die Kamera von oben ins Esszimmer (Pfad in `flat-camera.json`, für Blender und Web derselbe). Bis die Kamera losfliegt, steht ein Standbild (`public/3d/flat-poster.webp`, 3200 × 2000, aus three.js mit demselben Modell gerendert, damit es dem Live-Modell gleicht; `build_flat.py` überschreibt es mit einem path-getraceten Bild, das anders aussieht). Bei «Bewegung reduzieren», Datensparmodus oder ohne WebGL bleibt das Standbild. Neu bauen: `scripts/3d/` (Anleitung oben in `build_flat.py`); Möbel, Texturen und Himmel sind CC0 von Poly Haven.
- **Bewegung**: `src/components/motion/` – Federn (`springs.ts`), magnetische Haupt-Buttons (`Magnetic.tsx`, nur mit Maus), Seitenübergänge (`PageTransition.tsx`, React `<ViewTransition>`; vorwärts von rechts, «Zurück» von links). Jede neue Seite wird in `PageTransition` gehüllt.
- **Reduzierte Bewegung**: Mit «Bewegung reduzieren» im System gibt es keine Verschiebungen, keinen Magnet-Effekt und keine Federn; Seitenwechsel werden zu kurzen Überblendungen, der Häuser-Vergleich steht sofort im Endzustand.

## Was simuliert ist

Echt sind die Vergleichsmieten (BFS), die KI-Vertragsprüfung eigener Verträge, die Konten und «Miete teilen». Die übrigen externen Dienste sind Demo-Implementierungen: Es wird nichts gesendet und nichts bezahlt.

| Dienst | Verhalten |
| --- | --- |
| `rentData` (Vergleichsmieten) | **echt**: BFS-Durchschnitt je Kanton und Zimmerzahl (`BfsRentData`) |
| `clock` (heutiges Datum) | **echt**: aktuelles Datum in der Schweiz; mit `NEXT_PUBLIC_DEMO_TODAY` ein festes Demo-Datum (siehe oben) |
| `contractAnalyzer` (KI-Analyse) | **echt** für eigene Verträge: Gemma 4 auf Cloudflare Workers AI (`AiContractAnalyzer`, siehe «KI-Vertragsprüfung»); nichts wird gespeichert. Auch der Beispielvertrag (`public/beispielvertrag.pdf`) geht an die KI; nur wenn sie ausfällt, zeigt die App das vorbereitete Beispielergebnis (`DemoContractAnalyzer`), immer in der statischen Vorschau und in Tests mit `NEXT_PUBLIC_AI_ANALYSIS=off`. Fotos werden Seite für Seite gesammelt (höchstens 10), ein PDF geht sofort in die Prüfung. Die Datei liegt nur im Arbeitsspeicher des Tabs: nach einem Neuladen bittet die App, den Vertrag nochmals hochzuladen. |
| `payment` (TWINT, Karte, PostFinance, Rechnung; für Begleitung und Spenden) | meldet sofort «bezahlt» (die Schnittstelle kennt auch `{ status: 'redirect', url }` für Zahlungen auf der Seite des Anbieters) |
| `expertReview` (Fachperson, CHF 29.–) | «Fachperson fragen» (u. a. Kopfzeile, Vertragsergebnis, Mietrecht-Hilfe) meldet «Anfrage gesendet»; es wird nichts gesendet. Verrechnet würde erst, wenn die Fachperson die Anfrage annimmt. |
| `reminders` (Fristerinnerung) | berechnet nur die Erinnerungsdaten; mit Konto wird die Frist gespeichert, eine E-Mail geht aber nicht raus |
| `mailer` (E-Mails zu Konten) | verschickt nichts; im Entwicklungsmodus steht der Link im Terminal |

Neben jeder Aktion, deren Dienst simuliert ist, erscheint ein Testmodus-Hinweis. Ohne Konto bleiben Eingaben nur im Browser (`sessionStorage`) und sind nach dem Schliessen des Tabs weg; mit Konto wird der Stand zusätzlich gespeichert. Angaben von der Startseite gehen über den URL-Teil nach `#` an `/vergleich` und erreichen deshalb nie den Server.

## Annahmen im Prototyp (vom Team zu prüfen)

- **Preise** (`prices` in `src/services/types.ts`): Vergleich, KI-Vertragsprüfung und Mietrecht-Hilfe sind gratis. Kostenpflichtig ist nur, wo ein Mensch arbeitet: Fachperson prüft nach CHF 29.–, Begleitung bei der Anfechtung CHF 49.–. Die Fachperson wird erst verrechnet, wenn sie die Anfrage annimmt; wie die Verrechnung genau läuft, ist offen. Finanzierung im Übrigen über Fördergelder, Partnerschaften und Spenden (Konzept, noch nicht geprüft).
- **Depot:** Höchstens drei Monatszinse (Art. 257e Abs. 2 OR); die App rechnet vorsichtig mit der Miete inklusive Nebenkosten (Beispielvertrag: 3 × CHF 1'800 = CHF 5'400), damit der Anspruch nie zu hoch angegeben wird.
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
  app/          Seiten (Next.js App Router) und Server-Routen (api/auth, api/community)
  components/   UI-Bausteine (ui/), App-Rahmen (shell/), Konto (account/) und Teile der drei Abläufe (rent/, contract/, challenge/)
  content/      Texte der Mietrecht-Hilfe
  data/         aufbereitete BFS-Mieten und Kantonsgrenzen (JSON, von scripts/data erzeugt)
  domain/       reine Fachlogik ohne React: Geldbeträge, Daten, Kantone, Mietvergleich, Frist, Anfechtung, Gesuch, Vertragsregeln
  server/       nur auf dem Server: Datenbank, Schema, Anmeldung, Konto, Miete teilen
  services/     Schnittstellen und Implementierungen der externen Dienste (Austauschstelle index.ts)
  state/        Ablauf-Zustand (FlowProvider, sessionStorage mit Rückfall auf Arbeitsspeicher)
data/raw/       Quelldateien mit Herkunft (README)
drizzle/        Datenbank-Migrationen
scripts/data/   Aufbereitung der BFS- und swisstopo-Daten
scripts/3d/     Blender-Build der 3D-Wohnung (Poly-Haven-Assets laden, bauen, Licht backen, exportieren)
public/3d/      die exportierte Wohnung (glTF für Desktop und Handy, Standbild)
docs/           Spezifikationen, Pläne und Design-Vorlagen
```

## Technik

Next.js (App Router), React, TypeScript, Tailwind CSS, Better Auth, Drizzle ORM mit libSQL, Vitest mit Testing Library. three.js für den 3D-Hero. Sicherheits-Header (u. a. Content-Security-Policy) stehen in `next.config.ts`.
