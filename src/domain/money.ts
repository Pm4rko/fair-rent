/** Parst Schweizer Frankenbeträge ("2'150", "2’150.–", "CHF 2 150", "2150.50"); null bei ungültig oder <= 0. */
export function parseChf(input: string): number | null {
  const s = input
    .replace(/CHF/gi, "")
    .replace(/['’\s]/g, "")
    .replace(/\.[–-]$/, ""); // only the Swiss ".–" suffix; a bare trailing minus ("5-") stays invalid
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Math.round(parseFloat(s) * 100) / 100;
  return n > 0 ? n : null;
}

export function formatChf(value: number): string {
  const [int, dec] = value.toFixed(Number.isInteger(value) ? 0 : 2).split(".");
  return `CHF ${int.replace(/\B(?=(\d{3})+$)/g, "'")}${dec ? "." + dec : ""}`;
}

/** Price/amount style of the designs: «CHF 2'150.–» for whole francs, «CHF 19.50» otherwise. */
export const formatChfDash = (value: number): string => `${formatChf(value)}${Number.isInteger(value) ? ".–" : ""}`;
