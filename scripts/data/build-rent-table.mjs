// Builds the BFS rent tables the comparison uses, all from the Strukturerhebung 2024 (sheet «2024»):
// - T 09.03.03.01 average rent by rooms and canton        → src/data/bfs-rents-2024.json
// - T 09.03.03.05 average rent per m² by rooms and canton → src/data/bfs-rent-m2-2024.json
// - T 09.03.03.64 average rent by tenancy and canton      → src/data/bfs-rent-tenure-2024.json
// Usage: npm run data:rents
import { readFileSync, writeFileSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
import readXlsxFile from "read-excel-file/node";

const CLASSES = ["1", "2", "3", "4", "5", "6+"];
// Tenancy («Bezugsdauer der Wohnung»): new build (≤ 2 years old), new tenancy in an older flat (under 2 years), then years lived there.
const TENURES = ["neubau", "neu", "2-5", "6-10", "11-20", "21+"];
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
// `digits`: francs are whole numbers, francs per m² keep one decimal.
function cell(v, ci, bracketed, digits) {
  const round = (n) => Math.round(n * 10 ** digits) / 10 ** digits;
  if (typeof v === "number") return { avg: round(v), ci: round(Number(ci) || 0), uncertain: bracketed };
  const s = String(v ?? "").trim();
  const m = s.match(/^\(\s*([\d.]+)\s*\)$/);
  if (m) return { avg: round(Number(m[1])), ci: round(Number(String(ci).replace(/[()]/g, "")) || 0), uncertain: true };
  return null;
}

/** Columns: name, total (avg, ci), then one (avg, ci) pair per key. Returns the «Schweiz» row and the 26 cantons. */
async function readTable(src, keys, digits) {
  // read-excel-file v9 returns one { sheet, data } entry per requested sheet.
  const [{ data: rows }] = await readXlsxFile(src, { sheet: "2024" });
  const bracketed = bracketedCells(src, "2024");
  const cantons = {};
  let swiss = null;
  for (const [i, r] of rows.entries()) {
    const name = String(r[0] ?? "").trim();
    const at = (c) => cell(r[c], r[c + 1], bracketed.has(`${column(c)}${i + 1}`), digits);
    const values = () => ({ total: at(1), ...Object.fromEntries(keys.map((k, j) => [k, at(3 + j * 2)])) });
    if (name === "Schweiz") swiss = values();
    else if (NAMES[name]) cantons[NAMES[name]] = values();
  }
  if (!swiss) throw new Error(`${src}: no row «Schweiz»`);
  if (Object.keys(cantons).length !== 26) throw new Error(`${src}: expected 26 cantons, got ${Object.keys(cantons).length}`);
  return { swiss, cantons };
}

function write(out, json) {
  writeFileSync(out, JSON.stringify(json, null, 1) + "\n");
  console.log(`wrote ${out}`);
}

// The rooms table keeps its shape without a total: the app reads the room classes only.
const withoutTotal = (v) => Object.fromEntries(Object.entries(v).filter(([k]) => k !== "total"));
const rooms = await readTable("data/raw/bfs-T09.03.03.01-mietpreis-zimmer-kanton.xlsx", CLASSES, 0);
write("src/data/bfs-rents-2024.json", {
  year: 2024,
  source: "BFS, Strukturerhebung 2024, T 09.03.03.01",
  classes: CLASSES,
  swiss: withoutTotal(rooms.swiss),
  cantons: Object.fromEntries(Object.entries(rooms.cantons).map(([c, v]) => [c, withoutTotal(v)])),
});
const m2 = await readTable("data/raw/bfs-T09.03.03.05-mietpreis-m2-zimmer-kanton.xlsx", CLASSES, 1);
write("src/data/bfs-rent-m2-2024.json", { year: 2024, source: "BFS, Strukturerhebung 2024, T 09.03.03.05", classes: CLASSES, ...m2 });
const tenure = await readTable("data/raw/bfs-T09.03.03.64-mietpreis-bezugsdauer-kanton.xlsx", TENURES, 0);
write("src/data/bfs-rent-tenure-2024.json", { year: 2024, source: "BFS, Strukturerhebung 2024, T 09.03.03.64", tenures: TENURES, ...tenure });
