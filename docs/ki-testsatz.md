# KI-Testsatz: Messungen

`npm run eval` lässt jeden Vertrag aus `src/server/contract/eval/cases.ts` dreimal durch die echte KI laufen und hängt hier eine Tabelle an.
Braucht `CLOUDFLARE_ACCOUNT_ID` und `CLOUDFLARE_AI_TOKEN` in `.env.local`. Optional: `AI_MODEL=mistral`, `AI_THINK=1` (Nachdenken).

Regel: Eine Änderung an der KI-Prüfung kommt nur auf `main`, wenn «Fehler gefunden» und «richtig» nicht sinken und «falsche auffällig» nicht steigt.

## 2026-12-12 19:07, gemma, 3 Läufe
| Vertrag | Fehler gefunden (Schnitt) | falsche «auffällig» (Schnitt) | richtig (Schnitt) | stabil über alle Läufe | Abweichungen |
| --- | --- | --- | --- | --- | --- |
| Beispielvertrag (PDF) | 2.0 von 2 | 1.0 | 10.0 von 11 | 24 von 24 | Ziff. 6.6 (soll pruefen: auffaellig/auffaellig/auffaellig) |
| Testvertrag mit 6 Fallen | 6.0 von 6 | 0.0 | 10.0 von 10 | 10 von 10 | – |
| Sauberer Vertrag | 0.0 von 0 | 0.0 | 10.0 von 10 | 10 von 10 | – |

## 2026-12-12 19:18, gemma, mit Nachdenken, 3 Läufe
| Vertrag | Fehler gefunden (Schnitt) | falsche «auffällig» (Schnitt) | richtig (Schnitt) | stabil über alle Läufe | Abweichungen |
| --- | --- | --- | --- | --- | --- |
| Beispielvertrag (PDF) | 1.0 von 2 | 0.0 | 2.0 von 11 | 17 von 24 | Ziff. 3.3 (soll ok: pruefen/pruefen/pruefen), Ziff. 3.4 (soll ok: pruefen/pruefen/pruefen), Ziff. 4.1 (soll ok: pruefen/pruefen/pruefen), Ziff. 4.2 (soll ok: pruefen/pruefen/pruefen), Ziff. 6.1 (soll ok: pruefen/pruefen/pruefen), Ziff. 6.2 (soll auffaellig: pruefen/pruefen/pruefen), Ziff. 6.3 (soll ok: pruefen/pruefen/pruefen), Ziff. 6.4 (soll ok: pruefen/pruefen/pruefen), Ziff. 6.5 (soll ok: pruefen/pruefen/pruefen) |
| Testvertrag mit 6 Fallen | 1.0 von 6 | 0.0 | 1.0 von 10 | 10 von 10 | § 1 (soll ok: pruefen/pruefen/pruefen), § 2 (soll ok: pruefen/pruefen/pruefen), § 3 (soll auffaellig: pruefen/pruefen/pruefen), § 4 (soll ok: pruefen/pruefen/pruefen), § 5 (soll auffaellig: pruefen/pruefen/pruefen), § 7 (soll auffaellig: pruefen/pruefen/pruefen), § 8 (soll auffaellig: pruefen/pruefen/pruefen), § 9 (soll auffaellig: pruefen/pruefen/pruefen), § 10 (soll ok: pruefen/pruefen/pruefen) |
| Sauberer Vertrag | 0.0 von 0 | 0.0 | 0.0 von 10 | 10 von 10 | § 1 (soll ok: pruefen/pruefen/pruefen), § 2 (soll ok: pruefen/pruefen/pruefen), § 3 (soll ok: pruefen/pruefen/pruefen), § 4 (soll ok: pruefen/pruefen/pruefen), § 5 (soll ok: pruefen/pruefen/pruefen), § 6 (soll ok: pruefen/pruefen/pruefen), § 7 (soll ok: pruefen/pruefen/pruefen), § 8 (soll ok: pruefen/pruefen/pruefen), § 9 (soll ok: pruefen/pruefen/pruefen), § 10 (soll ok: pruefen/pruefen/pruefen) |

Mit Nachdenken scheitern fast alle Pakete (keine gültige Antwort innerhalb der Grenzen), die Klauseln erscheinen dann als «prüfen» ohne Urteil. Ein Lauf dauerte über 10 Minuten. Nachdenken bleibt darum aus (`AI_THINK` nicht setzen).

Entschieden (12.12.2026): Ziff. 6.6 des Beispielvertrags (Endreinigung mit Abnahmegarantie) ist «auffällig», wie die KI stabil urteilt. Quellen:
- Mieterverband (MV Schwyz, «Tipps» zur Wohnungsabgabe): Nach Ansicht des MV und mehrerer kantonaler Gerichte und Schlichtungsbehörden kann die Mieterschaft auch vertraglich nicht zu einem solchen Service verpflichtet werden (Art. 267 OR). http://www.mieterverband.ch/mv-sz/mietrecht/ende-der-miete/wohnungsabgabe-protokoll/tipps
- Mieterverband, Merkblatt «Auszug: Was müssen Mieter*innen reinigen?»: Klauseln, die eine Fachperson vorschreiben, sind unverbindlich. https://www.mieterverband.ch/upd_fm_media/ratgeber-mietrecht/topthemen/wohnungsabgabe-protokoll/merkblatt_auszug_reinigung.pdf
- Einschränkung: Mieterverband-Miettipp (2016) und mietrecht24 nennen die Frage «nicht ganz geklärt»; ein Bundesgerichtsurteil gibt es nicht. Darum erklärt die App die Klausel mit «nach Ansicht des Mieterverbands», und der Brief schreibt «meiner Ansicht nach».
Testsatz und vorbereitetes Beispielergebnis erwarten seither «auffällig»; die Messung vom 12.12. 19:07 entspricht damit 11 von 11.
