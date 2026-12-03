# FairRent – Kantonskarte, Footer, Konto und «Miete teilen» (Design)

Stand: 03.12.2026 · Branch `claude/fairrent-brand-redesign` · Entscheidungen zur Umsetzung vom Nutzer an Claude übergeben («best practice, praktisch, logisch»); Claudes Entscheidungen sind mit *(Claude)* markiert.

## Warum

FairRent soll an der «Höhle der Löwen» überzeugen und danach von echten Mietenden genutzt werden. Der Vergleich soll schneller und anschaulicher werden (weniger Eingaben, eine Schweizer Karte statt Demo-Daten zu einer PLZ), die Seite braucht einen vollständigen Footer, und Nutzer sollen ein Konto anlegen können.

## Teile und Reihenfolge

1. **Footer + Rechtsseiten** (klein)
2. **Vergleich mit Kantonskarte** (mittel)
3. **Konto (Login) + «Miete teilen»** (gross, erstes Backend)

Jeder Teil wird für sich fertig, getestet und committet.

---

## 1 · Footer und Seiten

**Spalten** *(Claude, vom Nutzer bestätigt)*

| FairRent | Unterstützung | Rechtliches |
|---|---|---|
| Miete vergleichen → `/vergleich` | Miete teilen → `/miete-teilen` | Nutzungsbedingungen → `/nutzungsbedingungen` |
| Vertrag prüfen → `/vertrag` | Wichtig zu wissen → `/hilfe` | Datenschutzerklärung → `/datenschutz` |
| Anfangsmiete anfechten → `/anfechtung` | Fachperson fragen (öffnet Dialog) | Cookie-Einstellungen → `/cookies` |

Nicht gewünscht (Nutzer): Spenden, Referenz-Wohnungen, Business Apartments melden.

- Gestaltung: waldgrünes Band (wie heute), drei Spalten ab 768 px, darunter eine Zeile mit Logo-Kachel, «FairRent ersetzt keine Rechtsberatung», © und Datenquellen («Mietpreise: BFS, Strukturerhebung 2024 · Kantonsgrenzen: © swisstopo»). Spaltentitel in Creme, Links in Creme 80 % mit `word-draw`-Hover; Ziele ≥ 44 px auf dem Handy.
- **Rechtsseiten** *(Claude)*: sorgfältige Entwürfe nach nDSG (Datenschutz: welche Daten, wozu, wo gespeichert, wie lange, Rechte, Kontakt) und Nutzungsbedingungen (keine Rechtsberatung, Testmodus, Haftung). Oben ein Hinweis «Entwurf – vor dem Livegang von einer Fachperson prüfen lassen». Keine erfundenen Firmendaten: Kontakt als Platzhalter-Feld, im Text klar markiert.
- **Cookie-Einstellungen** *(Claude)*: ehrliche Seite – FairRent setzt nur ein technisch notwendiges Sitzungs-Cookie, wenn du dich anmeldest; kein Tracking, keine Werbung, daher kein Zustimmungsbanner. Keine Schalter, die nichts tun.

---

## 2 · Vergleich mit Kantonskarte

### Eingaben
- **Zimmer** (Chips 1 … 5+, halbe Zimmer wie heute), **Nettomiete**, **Mietbeginn** (optional, für die Frist).
- PLZ/Ort entfallen. Keine Nebenkosten (Nutzer).
- Startseite: Schnellformular mit Zimmer + Nettomiete.

### Daten *(Claude)*
- Quelle: BFS, «Durchschnittlicher Mietpreis in Franken nach Zimmerzahl und Kanton», T 09.03.03.01, Blatt 2024 (DAM-Asset 36398431). Wert = monatlicher **Netto**-Mietzins bestehender Mieter- und Genossenschaftswohnungen, mit Vertrauensintervall; Klassen 1, 2, 3, 4, 5, 6+ Zimmer.
- Aufbereitung: ein Skript `scripts/data/build-rent-table.mjs` liest die Excel-Datei (in `data/raw/` mitversioniert, Quelle und Abrufdatum in `data/raw/README.md`) und schreibt `src/data/bfs-rents-2024.json` (pro Kanton und Klasse: Mittelwert, ± Intervall, Flag «unterdrückt» bei `X`, Flag «unsicher» bei `( )`).
- **Halbe Zimmer** *(Claude, Annahme)*: x.5 = Mittel der Klassen x und x+1 (3.5 → Mittel aus 3 und 4); «5+» (5.5) → Mittel aus 5 und 6+. Im «So berechnen wir das»-Dialog offen erklärt.
- Fehlender Wert (`X`) → Kanton grau schraffiert «zu wenig Daten», nie eingefärbt. Unsicherer Wert → Hinweis im Tooltip.
- **Ehrlichkeit:** sichtbar unter der Karte: «Vergleich mit dem Durchschnitt aller bestehenden Mietverhältnisse inkl. Genossenschaften (BFS 2024). Neue Mietverträge liegen meist darüber.» Bewertungsschwellen unverändert: ≤ +10 % Üblich (grün), ≤ +25 % Eher hoch (amber), darüber Deutlich höher (rot); unter dem Durchschnitt ebenfalls grün.

### Karte *(Claude)*
- Geometrie: swisstopo swissBOUNDARIES3D (Open Government Data, Quellenangabe Pflicht), neueste Ausgabe von `data.geo.admin.ch`. Ein Skript `scripts/data/build-canton-map.mjs` lädt die Kantonsflächen, vereinfacht sie mit `mapshaper` (devDependency) auf ≈ 40–60 KB und schreibt `src/data/cantons.json` (je Kanton: Kürzel, Name DE, SVG-Pfad, Beschriftungspunkt). Nicht `swiss-maps` (Geodaten dort nur nicht-kommerziell).
- Darstellung: reines React-SVG, keine Kartenbibliothek zur Laufzeit. Füllung je Bewertung (Grün/Amber/Rot aus den Tokens, mit hellen Abstufungen damit Grenzen lesbar bleiben), Grenzen weiss 1 px, Hover/Fokus hebt den Kanton mit Waldgrün-Rand hervor.
- **Interaktion:** Maus → Tooltip am Zeiger (Kanton, Ø für deine Zimmerzahl, ± Intervall, deine Abweichung in % und CHF, Bewertung). Handy → Tippen zeigt dieselbe Info in einer Karte unter der Karte. Tastatur → jeder Kanton fokussierbar (Tab/Pfeile), Enter wählt ihn.
- **«Mein Kanton»:** Klick/Tippen/Enter wählt den eigenen Kanton (im Flow-Zustand `canton`). Darunter erscheint das persönliche Ergebnis: Häuser-Grafik (Mitte = Kantonsdurchschnitt), Unterschied pro Monat/Jahr, Fristbanner (wenn Mietbeginn), «Nächste Schritte». Ohne Auswahl bleibt die Karte Überblick.
- **Barrierefreiheit:** Legende mit Text, nie nur Farbe; sortierbare Liste aller 26 Kantone unter der Karte (Kanton, Ø, Abweichung, Bewertung), die auch Auswahl erlaubt; reduzierte Bewegung respektiert.
- Bisheriges Histogramm («146 ähnliche Wohnungen») und die Demo-Inserate entfallen (Code und Tests entfernen).

### Folgen für andere Abläufe
- **Anfechtung** braucht die Adresse der Wohnung für das Gesuch: PLZ, Ort und Kanton werden dort abgefragt (Formular in den Angaben); der Kanton ist vorausgewählt, wenn er auf der Karte gewählt wurde. *(Claude: kein PLZ→Kanton-Verzeichnis nötig.)*
- **Nächste Schritte:** Beratungsstellen nach Kanton statt PLZ.
- Datenmodell: `RentInput = { rooms, netRent, handover, canton?: CantonCode, plz?, place? }`; alte gespeicherte Zustände ohne `canton` bleiben gültig.

---

## 3 · Konto und «Miete teilen»

### Grundsätze *(Claude)*
- **Konto ist freiwillig.** Alles funktioniert ohne Anmeldung; kein Login-Zwang.
- Ein Konto speichert, was heute beim Schliessen des Tabs verloren geht, und schaltet Erinnerungen und «Miete teilen» frei.
- So wenig Daten wie möglich (nDSG): E-Mail, Passwort-Hash, gewünschter Vorname optional. **Nie** Vertragsdateien.

### Was ein Konto kann
1. **Registrieren, anmelden, abmelden** mit E-Mail + Passwort (≥ 10 Zeichen); E-Mail-Bestätigung und Passwort-Reset.
2. **«Mein FairRent»** (`/konto`): gespeicherter Vergleich (Zimmer, Miete, Kanton, Mietbeginn), Stand der Anfechtung, gekaufte Vertragsdetails. Der Flow-Zustand wird beim Anmelden ins Konto übernommen und auf jedem Gerät wiederhergestellt.
3. **Fristerinnerung per E-Mail** (Opt-in): Termine wie heute berechnet; Versand über den Mail-Dienst.
4. **Miete teilen** (nur mit Konto, damit jede Person einmal pro Jahr zählt).
5. **Konto löschen** mit allen Daten (sofort, unwiderruflich, mit Bestätigung).

### Technik *(Claude)*
- **Better Auth** (Auth.js-Team ist dorthin gewechselt; läuft in der eigenen App, Daten in der eigenen DB). Route Handler `src/app/api/auth/[...all]/route.ts`; Sitzungsprüfung in Server-Komponenten, kein Middleware-Zwang (Next 16 heisst sie `proxy.ts`).
- **Datenbank:** libSQL/SQLite über **Drizzle ORM** – lokal Datei `data/fairrent.db`, produktiv `DATABASE_URL` (z. B. Turso, Region EU) ohne Codeänderung. Migrationen mit drizzle-kit.
- **Sicherheit:** Passwort-Hash (scrypt, Better-Auth-Standard), Rate-Limit auf Auth-Endpunkten, Sitzungs-Cookie `HttpOnly; Secure; SameSite=Lax`, CSRF-Schutz von Better Auth, CSP bleibt (`'self'`). Geheimnisse nur über Umgebungsvariablen (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DATABASE_URL`, Mail-Zugang) – README dokumentiert sie.
- **Mail-Dienst** als neuer Service im bestehenden Muster (`src/services`): `Mailer`-Interface, `DemoMailer` (`isSimulated = true`: versendet nichts, zeigt Bestätigungs-/Reset-Link im Testmodus auf dem Bildschirm und im Server-Log), später SMTP/Postmark. Im Testmodus ist die E-Mail-Bestätigung nicht Pflicht.
- **Erinnerungen versenden** braucht einen zeitgesteuerten Job; in diesem Schritt werden nur Opt-in und Termine gespeichert und angezeigt, der Versand-Job ist vorbereitet, aber nicht eingeplant (Nicht-Ziel).

### Datenmodell
- Better-Auth-Tabellen (`user`, `session`, `account`, `verification`).
- `flow_snapshot (user_id, json, updated_at)` – der bestehende `FlowState` (ohne Dateiinhalt).
- `reminder_optin (user_id, deadline, created_at)`.
- `rent_contribution (id, canton, rooms, net_rent, lease_start_year, created_month)` – **ohne** Benutzerbezug; `user.rent_shared_year` verhindert Mehrfachbeiträge.
- Anzeige der Community-Werte erst ab **10** Beiträgen je Kanton und Zimmerklasse (Median, n) im Karten-Tooltip, sonst unsichtbar.

### «Miete teilen» (`/miete-teilen`)
Erklärt Zweck und Anonymität, Formular: Kanton, Zimmer, Nettomiete, Jahr des Mietbeginns (aus dem Vergleich vorausgefüllt). Plausibilitätsgrenzen wie im Vergleich. Ohne Konto: Hinweis + «Konto erstellen».

### Vorschau-Artefakt
Die statische Vorschau hat keinen Server: Login und «Miete teilen» zeigen dort «In der Vorschau nicht verfügbar – lokal mit `npm run dev` testen». Alles andere bleibt testbar.

---

## Ansätze

- **Karte:** (gewählt) eigenes SVG aus swisstopo-Daten, im Build erzeugt · D3/TopoJSON zur Laufzeit (mehr JS, gleiche Daten) · fertige `swiss-maps`-Dateien (Lizenz nur nicht-kommerziell → verworfen).
- **Login:** (gewählt) Better Auth + eigene libSQL-DB · gehosteter Dienst wie Clerk (schnell, aber Personendaten bei US-Anbieter, Kosten) · nur simuliertes Login (für den Pitch, aber nicht marktreif → verworfen).
- **Vergleichsdaten:** (gewählt) offizielle BFS-Kantonsmittel nach Zimmerzahl · Inseratedaten (nicht frei verfügbar).

## Nicht-Ziele
Social Login, Passkeys/2FA (später), echte Zahlungen, Admin-Oberfläche, echter E-Mail-Versand und eingeplanter Erinnerungs-Job, Mietpreise unter Kantonsebene.

## Anti-Ziele
Login-Zwang; gespeicherte Vertragsdateien; geteilte Mieten, die auf eine Person zurückführbar sind; eingefärbte Kantone ohne Daten; Farbe als einzige Information.

## Prüfung
Unit-Tests (Datenaufbereitung, Halbe-Zimmer-Regel, Bewertung, Formulare, Mindestanzahl Community), Integrationstests für Auth-Routen gegen eine Test-DB, Playwright: Karte (Hover, Tippen, Tastatur, Auswahl), Login/Logout/Löschen, 320/390/1440 px, reduzierte Bewegung, Kontraste.

## Dem Umsetzenden überlassen
Exakte Kartenvereinfachung, Tooltip-Positionierung, Datei-Aufteilung, Texte der Rechtsseiten im Rahmen oben.
