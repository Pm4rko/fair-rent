import { checkDeposit } from "@/domain/contract/rules";
import type { Clause } from "@/domain/contract/types";
import { formatChfDash as chf } from "@/domain/money";

// The prepared result for public/beispielvertrag.pdf (St. Gallen form layout), shown when the AI is off or fails;
// paragraphs follow the form's numbering ("Ziff.").
// Rent (Ziff. 4) and deposit (Ziff. 5); explanation and letter derive their amounts from the deposit rule.
const NET_RENT = 1600;
const NEBENKOSTEN = 200;
const DEPOSIT = 7200;
const maxDeposit = checkDeposit(DEPOSIT, NET_RENT + NEBENKOSTEN).max;
const depositLetter = [
  "Sehr geehrte Damen und Herren",
  `Gemäss Ziffer 5 unseres Mietvertrags habe ich ein Depot von ${chf(DEPOSIT)} geleistet. Nach Art. 257e Abs. 2 OR sind höchstens drei Monatszinse erlaubt, also höchstens ${chf(maxDeposit)} (drei Monatsmieten inklusive Nebenkosten).`,
  `Bitte passen Sie das Depot an und überweisen Sie mir ${chf(DEPOSIT - maxDeposit)}.`,
  "Freundliche Grüsse\n[Dein Name]",
].join("\n\n");

const ok = (id: string, ziff: string, title: string, text: string): Clause => ({ id, paragraph: `Ziff. ${ziff}`, title, text, status: "ok" });

export const sampleContract: Clause[] = [
  ok("p1", "2.2", "Mietsache", "3½-Zimmer-Wohnung, Lindenstrasse 12, 9000 St. Gallen, 2. Obergeschoss links, ca. 80 m²."),
  ok("p2", "3.1", "Mietbeginn", "Das Mietverhältnis beginnt am 1. Dezember 2026."),
  ok("p3", "3.2", "Mietdauer", "Das Mietverhältnis ist auf unbestimmte Zeit abgeschlossen."),
  ok("p4", "3.3", "Kündigung", "Kündigungsfrist drei Monate auf jedes Monatsende, ausgenommen auf den 31. Dezember."),
  ok("p5", "4.1", "Netto-Mietzins", "Netto-Mietzins Fr. 1'600.– je Monat."),
  ok("p7", "4.2", "Nebenkosten", "Akonto Fr. 200.– je Monat für Heizung, Warmwasser, Wasser, Hauswart und Allgemeinstrom."),
  {
    id: "p6",
    paragraph: "Ziff. 5",
    title: "Sicherheitsleistung",
    text: "Der Mieter leistet ein Mietzinsdepot von vier Monatsmieten (Fr. 7'200.–).",
    status: "auffaellig",
    explanation: `Bei Wohnungen darf das Depot höchstens drei Monatsmieten betragen – in der Praxis meist inklusive Nebenkosten. Du musst also höchstens ${chf(maxDeposit)} hinterlegen, nicht ${chf(DEPOSIT)}.`,
    law: { article: "Art. 257e Abs. 2 OR", text: "Bei Wohnräumen darf die Sicherheit höchstens drei Monatszinse betragen." },
    action: "Bitte die Verwaltung schriftlich, das Depot auf drei Monatsmieten zu reduzieren. Den Brief haben wir vorbereitet.",
    headline: "Dein Depot ist zu hoch",
    letter: depositLetter,
  },
  ok("p8", "6.1", "Nebenkostenabrechnung", "Die Nebenkosten werden jährlich per 30. Juni nach Aufwand abgerechnet."),
  {
    id: "p9",
    paragraph: "Ziff. 6.2",
    title: "Kleiner Unterhalt",
    text: "Reparaturen bis Fr. 500.– pro Fall gehen zulasten des Mieters.",
    status: "auffaellig",
    explanation:
      "Kleine Mängel (z. B. Duschschlauch, Glühbirne) bezahlst du selbst. Eine feste Grenze von CHF 500.- pro Fall geht darüber hinaus.",
    law: { article: "Art. 259 OR", text: "Kleine Reinigungen und Ausbesserungen gehen zulasten des Mieters." },
  },
  ok("p10", "6.3", "Untermiete", "Die Untervermietung bedarf der schriftlichen Zustimmung der Vermieterin."),
  ok("p11", "6.4", "Haustiere", "Die Haltung von Kleintieren ist gestattet."),
  ok("p13", "6.5", "Hausordnung", "Die Hausordnung ist Bestandteil des Mietvertrags."),
  {
    id: "p15",
    paragraph: "Ziff. 6.6",
    title: "Rückgabe",
    text: "Bei Auszug ist eine professionelle Endreinigung mit Abnahmegarantie zu beauftragen.",
    status: "pruefen",
    explanation: "Du musst die Wohnung sauber zurückgeben. Ob eine Firma mit Abnahmegarantie Pflicht ist, ist umstritten - kläre das vor dem Auszug.",
    law: { article: "Art. 267 OR", text: "Rückgabe im Zustand nach vertragsgemässem Gebrauch." },
  },
];
