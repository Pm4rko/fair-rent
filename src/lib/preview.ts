/**
 * The static preview (an exported build without a server) sets NEXT_PUBLIC_PREVIEW=1. There, sign-in, accounts
 * and sharing a rent cannot work: those screens show PREVIEW_NOTE and nothing asks the server for a session.
 */
export const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";
export const PREVIEW_NOTE = "In der Vorschau nicht verfügbar – lokal mit npm run dev testen.";

/**
 * A file from public/ as a URL. GitHub Pages serves the site under /<repo>/ (NEXT_PUBLIC_BASE_PATH); next/link and the
 * router add that prefix themselves, plain URLs (image sources, fetched files, raw <a href>) need it from here.
 */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
