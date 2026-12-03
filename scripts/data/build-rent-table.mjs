// Builds src/data/bfs-rents-2024.json from the BFS table T 09.03.03.01
// («Durchschnittlicher Mietpreis in Franken nach Zimmerzahl und Kanton», sheet 2024).
// Usage: npm run data:rents
import { readFileSync, writeFileSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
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

// The BFS marks values from fewer than 50 observations with brackets. In the xlsx the brackets are a number format
// (e.g. `[Black]\(# ###\)__`), so read-excel-file returns a plain number: look up each cell's format directly.
function bracketedCells(path, sheetName) {
  const zip = unzipSync(readFileSync(path));
  const xml = (name) => strFromU8(zip[name]);
  const rid = xml("xl/workbook.xml").match(new RegExp(`<sheet [^>]*name="${sheetName}"[^>]*r:id="([^"]+)"`))[1];
  const target = xml("xl/_rels/workbook.xml.rels").match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`))[1];
  const styles = xml("xl/styles.xml");
  const formats = Object.fromEntries([...styles.matchAll(/<numFmt numFmtId="(\d+)" formatCode="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const xfs = styles.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/)[1];
  // A format that starts with an opening bracket (after an optional [Colour]) shows the number «(1234)».
  const bracketed = [...xfs.matchAll(/<xf ([^>]*)/g)].map((m) => /^(\[[A-Za-z]+\])?\\\(/.test(formats[m[1].match(/numFmtId="(\d+)"/)[1]] ?? ""));
  const out = new Set();
  for (const m of xml(`xl/${target.replace(/^\/?xl\//, "")}`).matchAll(/<c r="([A-Z]+\d+)"[^>]*? s="(\d+)"/g)) if (bracketed[Number(m[2])]) out.add(m[1]);
  return out;
}
const column = (i) => String.fromCharCode(65 + i); // 0 → A; the table never goes past Z

// A cell is a number, "X" (suppressed) or text "(1234)"; `bracketed` says the number is shown in brackets.
function cell(v, ci, bracketed) {
  if (typeof v === "number") return { avg: Math.round(v), ci: Math.round(Number(ci) || 0), uncertain: bracketed };
  const s = String(v ?? "").trim();
  const m = s.match(/^\(\s*(\d+)\s*\)$/);
  if (m) return { avg: Number(m[1]), ci: Math.round(Number(String(ci).replace(/[()]/g, "")) || 0), uncertain: true };
  return null;
}

// read-excel-file v9 returns one { sheet, data } entry per requested sheet.
const [{ data: rows }] = await readXlsxFile(SRC, { sheet: "2024" });
const bracketed = bracketedCells(SRC, "2024");
const cantons = {};
let swiss = null;
for (const [i, r] of rows.entries()) {
  const name = String(r[0] ?? "").trim();
  // Columns: name, total avg, total ci, then (avg, ci) for 1, 2, 3, 4, 5, 6+.
  const values = () => Object.fromEntries(CLASSES.map((k, j) => [k, cell(r[3 + j * 2], r[4 + j * 2], bracketed.has(`${column(3 + j * 2)}${i + 1}`))]));
  if (name === "Schweiz") swiss = values();
  else if (NAMES[name]) cantons[NAMES[name]] = values();
}
if (!swiss) throw new Error("no row «Schweiz»");
if (Object.keys(cantons).length !== 26) throw new Error(`expected 26 cantons, got ${Object.keys(cantons).length}`);
writeFileSync(OUT, JSON.stringify({ year: 2024, source: "BFS, Strukturerhebung 2024, T 09.03.03.01", classes: CLASSES, swiss, cantons }, null, 1) + "\n");
console.log(`wrote ${OUT}`);
