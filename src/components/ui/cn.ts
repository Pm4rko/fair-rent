export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** Press feedback for small controls (chips, options, tiles): colour on hover, a short scale on press. See `.tap` in globals.css. */
export const press = "tap";
/** Same as `press`; kept for elements that have no other transition. */
export const pressAlone = "tap";

/** Linked cards and rows: lift 2 px, edge darkens, soft shadow; hit area stays under the pointer. See `.lift`. Don't combine with `press`. */
export const lift = "lift";
