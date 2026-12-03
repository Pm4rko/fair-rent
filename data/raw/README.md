# Rohdaten

## Mietpreise
- Datei: `bfs-T09.03.03.01-mietpreis-zimmer-kanton.xlsx`
- Quelle: Bundesamt für Statistik (BFS), «Durchschnittlicher Mietpreis in Franken nach Zimmerzahl und Kanton», T 09.03.03.01, Strukturerhebung (SE) und Gebäude- und Wohnungsstatistik (GWS).
- Download: https://dam-api.bfs.admin.ch/hub/api/dam/assets/36398431/master (Asset 36398431), abgerufen am 03.12.2026.
- Inhalt: monatlicher Netto-Mietzins (ohne Neben- und Heizkosten) bewohnter Mieter- und Genossenschaftswohnungen; `X` = nicht publiziert, `( )` = weniger als 50 Beobachtungen.
- Nutzung: Open Government Data, Quellenangabe Pflicht («Quelle: BFS»).
- Aufbereitung: `npm run data:rents` → `src/data/bfs-rents-2024.json`.

## Kantonsgrenzen
- Quelle: swisstopo, swissBOUNDARIES3D (Ausgabe 2026-01), Ebene `KANTONSGEBIET`, über https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissboundaries3d
- Nutzung: Open Government Data, Quellenangabe Pflicht («© swisstopo»).
- Aufbereitung: `npm run data:map` lädt die neueste Ausgabe nach `data/cache/` (nicht versioniert), vereinfacht sie mit mapshaper (1.2 %, alle Kantone bleiben erhalten) und schreibt `src/data/cantons-map.json` (SVG-Pfade, 1000 Einheiten breit, Beschriftungspunkt je Kanton).
