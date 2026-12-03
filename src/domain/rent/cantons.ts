/** The 26 cantons in official BFS order (canton number 1–26), German names as BFS publishes them. */
export const CANTONS = [
  { code: "ZH", name: "Zürich" },
  { code: "BE", name: "Bern" },
  { code: "LU", name: "Luzern" },
  { code: "UR", name: "Uri" },
  { code: "SZ", name: "Schwyz" },
  { code: "OW", name: "Obwalden" },
  { code: "NW", name: "Nidwalden" },
  { code: "GL", name: "Glarus" },
  { code: "ZG", name: "Zug" },
  { code: "FR", name: "Freiburg" },
  { code: "SO", name: "Solothurn" },
  { code: "BS", name: "Basel-Stadt" },
  { code: "BL", name: "Basel-Landschaft" },
  { code: "SH", name: "Schaffhausen" },
  { code: "AR", name: "Appenzell A.Rh." },
  { code: "AI", name: "Appenzell I.Rh." },
  { code: "SG", name: "St.Gallen" },
  { code: "GR", name: "Graubünden" },
  { code: "AG", name: "Aargau" },
  { code: "TG", name: "Thurgau" },
  { code: "TI", name: "Tessin" },
  { code: "VD", name: "Waadt" },
  { code: "VS", name: "Wallis" },
  { code: "NE", name: "Neuenburg" },
  { code: "GE", name: "Genf" },
  { code: "JU", name: "Jura" },
] as const;

export type CantonCode = (typeof CANTONS)[number]["code"];

const CODES = new Set<string>(CANTONS.map((c) => c.code));
export const isCantonCode = (s: string): s is CantonCode => CODES.has(s);
export const cantonName = (c: CantonCode): string => CANTONS.find((x) => x.code === c)!.name;
