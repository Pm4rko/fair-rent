# Etappe 2 – Voraussetzungen vor echten Nutzerdaten

Etappe 1 ist ein Prototyp: Alle Dienste sind simuliert, nichts verlässt den Browser. Sobald echte Dienste (KI-Analyse, Zahlung, Fachperson, Erinnerung) angeschlossen werden, müssen diese Punkte erfüllt sein. Quelle: Sicherheits-Review am Ende von Etappe 1.

1. **Server-Grenze.** Jeder echte Dienst läuft als Server-Route (`src/app/api/…`). Im Browser liegt nur die Klasse in `src/services/`, die `fetch('/api/…')` aufruft. Schlüssel nur in Server-Umgebungsvariablen, nie in `NEXT_PUBLIC_*`; Module mit SDK oder Schlüssel beginnen mit `import "server-only";`.
2. **Upload serverseitig prüfen.** Typ anhand des Dateiinhalts (nicht nur Endung oder MIME-Angabe des Browsers), Grösse ≤ 20 MB, Seitenzahl begrenzen, Dateinamen nie ungeprüft übernehmen. Die Prüfung im Browser ist nur Komfort.
3. **Schwärzen vor der KI.** Namen, Adressen und weitere Personendaten werden entfernt, bevor der Vertrag an ein KI-Modell geht.
4. **KI-Antwort als unsicher behandeln.** Die Antwort gegen ein festes Schema prüfen (Klausel-Status, Paragraf, Gesetzesartikel aus einer erlaubten Liste), nie als HTML ausgeben, Gesetzesregeln wie das Depot weiterhin fest im Code abgleichen.
5. **Speicherung und Löschung.** Speicherort in der Schweiz, verschlüsselt; automatische Löschung nach 30 Tagen tatsächlich umsetzen und testen; «Jetzt löschen» löscht auch auf dem Server.
6. **Bezahlung serverseitig freischalten.** Ob bezahlt wurde, entscheidet der Server (Bestätigung des Zahlungsanbieters per Webhook, signiert und geprüft), nicht das `paid`-Flag im Browser. Für TWINT/PostFinance eine Rückkehrseite, die beim Server nachfragt.
7. **E-Mail nur mit Double-Opt-in.** Erinnerungen und Antworten der Fachperson erst nach Bestätigung der Adresse senden; Versand pro Adresse und pro Stunde begrenzen; Abmelden mit einem Klick.
8. **Rate-Limits und Kostendeckel.** Pro Nutzerin/IP begrenzen, wie oft analysiert, angefragt und gesendet werden kann; Tages-Budget für KI-Kosten mit Abschaltung.
9. **Strengere Header.** CSP mit Nonce statt `'unsafe-inline'` für Skripte, dazu HSTS (`Strict-Transport-Security`) auf der echten Domain.
10. **Gemeinsame Eingabe-Schemas.** Formular, `sessionStorage`-Loader und Server-Routen prüfen mit denselben Regeln (PLZ, Beträge ≤ CHF 50'000, Zimmer in 0.5-Schritten, Textlängen).
11. **Datenschutz-Texte wahr machen.** Aussagen wie «Gespeichert in der Schweiz», «geschwärzt» oder «automatisch gelöscht» erscheinen nur, wenn sie technisch stimmen (heute über `isSimulated` gesteuert). Mit jedem Anbieter, der Daten verarbeitet (Hosting, KI, Zahlung, E-Mail), einen Auftragsverarbeitungsvertrag abschliessen; Datenschutzerklärung nach revDSG.

Zusätzlich: Rechtliche Texte (Artikel, Klausel-Erklärungen, Musterbrief, Gesuch) vor Tests von einer Fachperson prüfen lassen, und für echte Tests mit `NEXT_PUBLIC_DEMO_TODAY=system` bauen.
