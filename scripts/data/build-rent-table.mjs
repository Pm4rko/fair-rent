// Builds src/data/bfs-rents-2024.json from the BFS table T 09.03.03.01
// («Durchschnittlicher Mietpreis in Franken nach Zimmerzahl und Kanton», sheet 2024).
// Usage: npm run data:rents
import { writeFileSync } from "node:fs";
import readXlsxFile from "read-excel-file/node";

const SRC = "data/raw/bfs-T09.03.03.01-mietpreis-zimmer-kanton.xlsx";
const OUT = "src/data/bfs-rents-2024.json";
const CLASSES = ["1", "2", "3", "4", "5", "6+"];
const NAMES = {
  "Zürich": "ZH", "Bern": "BE", "Luzern": "LU", "Uri": "UR", "Schwyz": "SZ", "Obwalden": "OW", "Nidwalden": "NW",
  "Glarus": "GL", "Zug": "ZG", "Freiburg": "FR", "Solothurn": "SO", "Basel-Stadt": "BS", "Basel-Landschaft": "BL",
  "Schaffhausen": "SH", "Appenzell A.Rh.": "AR", "Appenzell I.Rh.": "AI", "St.Gallen": "SG", "Graubünden": "GR",
  "Aargau": "AG", "Thurgau": "TG", "Tessin": "TI", "Waadt": "VD", "Wallis": "VS", "Neuenburg": "NE", "Genf": "GE", "Jura": "JU",
};

// A cell is a number, "X" (suppressed), or "(1234)" (fewer than 50 observations).
function cell(v, ci) {
  if (typeof v === "number") return { avg: Math.round(v), ci: Math.round(Number(ci) || 0), uncertain: false };
  const s = String(v ?? "").trim();
  const m = s.match(/^\(\s*(\d+)\s*\)$/);
  if (m) return { avg: Number(m[1]), ci: Math.round(Number(String(ci).replace(/[()]/g, "")) || 0), uncertain: true };
  return null;
}

// read-excel-file v9 returns one { sheet, data } entry per requested sheet.
const [{ data: rows }] = await readXlsxFile(SRC, { sheet: "2024" });
const cantons = {};
for (const r of rows) {
  const code = NAMES[String(r[0] ?? "").trim()];
  if (!code) continue;
  // Columns: name, total avg, total ci, then (avg, ci) for 1, 2, 3, 4, 5, 6+.
  cantons[code] = Object.fromEntries(CLASSES.map((k, i) => [k, cell(r[3 + i * 2], r[4 + i * 2])]));
}
if (Object.keys(cantons).length !== 26) throw new Error(`expected 26 cantons, got ${Object.keys(cantons).length}`);
writeFileSync(OUT, JSON.stringify({ year: 2024, source: "BFS, Strukturerhebung 2024, T 09.03.03.01", classes: CLASSES, cantons }, null, 1) + "\n");
console.log(`wrote ${OUT}`);
