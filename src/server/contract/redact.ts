import "server-only";

const X = "[geschwärzt]";

// Order matters: specific numbers first, so a phone pattern never eats half an IBAN.
const RULES: [RegExp, string][] = [
  [/\bCH\d{2}(?:\s?[0-9A-Z]{4}){4}\s?[0-9A-Z]\b/gi, X], // IBAN (CH, 21 chars, spaced or not)
  [/\b756\.?\d{4}\.?\d{4}\.?\d{2}\b/g, X], // AHV number
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, X], // e-mail
  [/(?:\+41|0041|\b0)\s?\(?\d{2}\)?[\s./-]?\d{3}[\s./-]?\d{2}[\s./-]?\d{2}\b/g, X], // Swiss phone
  // Street and number: «Musterstrasse 12a», «Rue du Lac 3», «Bahnhofplatz 1».
  [/\b[A-ZÄÖÜ][\wäöüéèà.-]*(?:strasse|str\.|gasse|weg|platz|allee|rain|ring|halde|matt|quai)\s+\d+[a-z]?\b/g, X],
  [/\b(?:Rue|Route|Chemin|Avenue|Via)\s+[\wäöüéèà' -]{2,40}?\s+\d+[a-z]?\b/g, X],
  // Titled names: «Herr Max Muster», «Frau Dr. Anna Beispiel».
  [/\b(?:Herr|Frau|Herrn)\s+(?:Dr\.\s+)?[A-ZÄÖÜ][\wäöüéèà-]+(?:\s+[A-ZÄÖÜ][\wäöüéèà-]+){0,2}/g, X],
  // Party lines: «Mieter: Max Muster», «Vermieterin: Immo AG» keeps the label, drops the name.
  [/\b((?:Ver)?[Mm]ieter(?:in|innen|schaft)?|Verwaltung|Solidarmieter(?:in)?)\s*:\s*[^\n,]{2,60}/g, `$1: ${X}`],
  // Date of birth.
  [/\b(?:geb\.|geboren(?: am)?)\s*\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}/gi, X],
];

/**
 * Best effort before the text leaves for the AI: IBAN, AHV number, e-mail, phone, street addresses, titled names and
 * the names after «Mieter:» / «Vermieter:». Postcode and town stay: they decide the canton and the authority.
 * shortcut: pattern based, untitled names inside running text can slip through; a named-entity model would catch more.
 */
export function redact(text: string): string {
  return RULES.reduce((t, [re, by]) => t.replace(re, by), text);
}
