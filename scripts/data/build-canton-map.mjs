// Builds src/data/cantons-map.json: simplified canton outlines as SVG paths.
// Source: swisstopo swissBOUNDARIES3D (Open Government Data, attribution «© swisstopo»), latest release.
// Usage: npm run data:map   (downloads into data/cache/, which is git-ignored)
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import mapshaper from "mapshaper";

const STAC = "https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissboundaries3d/items?limit=100";
const OUT = "src/data/cantons-map.json";
const WIDTH = 1000;
// BFS canton numbers 1–26 in official order.
const CODES = ["ZH","BE","LU","UR","SZ","OW","NW","GL","ZG","FR","SO","BS","BL","SH","AR","AI","SG","GR","AG","TG","TI","VD","VS","NE","GE","JU"];

const items = (await (await fetch(STAC)).json()).features.sort((a, b) => a.id.localeCompare(b.id));
const latest = items.at(-1);
const asset = Object.entries(latest.assets).find(([k]) => k.endsWith(".shp.zip"))[1];
mkdirSync("data/cache", { recursive: true });
const zip = `data/cache/${latest.id}.shp.zip`;
if (!existsSync(zip)) writeFileSync(zip, Buffer.from(await (await fetch(asset.href)).arrayBuffer()));
console.log(`source: ${latest.id}`);

// Canton areas → one feature per canton → simplified, keeping every canton (also the small Basel-Stadt).
const out = await mapshaper.applyCommands(
  `-i ${zip} -target *KANTONSGEBIET* -dissolve KANTONSNUM -simplify 1.2% keep-shapes ` +
    `-each 'lx=this.innerX, ly=this.innerY' -o format=geojson precision=1 cantons.json`,
);
const fc = JSON.parse(out["cantons.json"]);

let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
for (const f of fc.features) for (const poly of polygons(f.geometry)) for (const ring of poly) for (const [x, y] of ring) {
  minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
}
const s = WIDTH / (maxX - minX);
const H = Math.round((maxY - minY) * s);
const px = (x) => Math.round((x - minX) * s * 10) / 10;
const py = (y) => Math.round((maxY - y) * s * 10) / 10; // LV95 north is up; SVG y grows downward.

function polygons(g) { return g.type === "Polygon" ? [g.coordinates] : g.coordinates; }
const pathOf = (g) =>
  polygons(g).map((poly) => poly.map((ring) => "M" + ring.slice(0, -1).map(([x, y]) => `${px(x)} ${py(y)}`).join("L") + "Z").join("")).join("");

const cantons = fc.features
  .map((f) => ({ code: CODES[f.properties.KANTONSNUM - 1], d: pathOf(f.geometry), label: [px(f.properties.lx), py(f.properties.ly)] }))
  .sort((a, b) => CODES.indexOf(a.code) - CODES.indexOf(b.code));
if (cantons.length !== 26 || cantons.some((c) => !c.code)) throw new Error("expected 26 cantons");
writeFileSync(OUT, JSON.stringify({ source: `swisstopo ${latest.id}`, viewBox: `0 0 ${WIDTH} ${H}`, cantons }) + "\n");
console.log(`wrote ${OUT}`);
