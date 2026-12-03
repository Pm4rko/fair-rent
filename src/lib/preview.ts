/**
 * The static preview (an exported build without a server) sets NEXT_PUBLIC_PREVIEW=1. There, sign-in, accounts
 * and sharing a rent cannot work: those screens show PREVIEW_NOTE and nothing asks the server for a session.
 */
export const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";
export const PREVIEW_NOTE = "In der Vorschau nicht verfügbar – lokal mit npm run dev testen.";
