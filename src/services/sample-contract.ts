import { checkDeposit } from "@/domain/contract/rules";
import type { Clause } from "@/domain/contract/types";
import { formatChf } from "@/domain/money";

const ok = (n: number, title: string, text: string): Clause => ({ id: `p${n}`, paragraph: `§ ${n}`, title, text, status: "ok" });

// § 4 rent and § 6 deposit of the sample; explanation and letter derive their amounts from the deposit rule.
const NET_RENT = 2150;
const NEBENKOSTEN = 220;
const DEPOSIT = 8600;
const chf = (n: number) => `${formatChf(n)}.–`;
const maxDeposit = checkDeposit(DEPOSIT, NET_RENT + NEBENKOSTEN).max;
const depositLetter = [
  "Sehr geehrte Damen und Herren",
  `Gemäss § 6 unseres Mietvertrags habe ich ein Depot von ${chf(DEPOSIT)} geleistet. Nach Art. 257e Abs. 2 OR sind höchstens drei Monatszinse erlaubt, also höchstens ${chf(maxDeposit)} (drei Monatsmieten inklusive Nebenkosten).`,
  `Bitte passen Sie das Depot an und überweisen Sie mir ${chf(DEPOSIT - maxDeposit)}.`,
  "Freundliche Grüsse\n[Dein Name]",
].join("\n\n");

export const sampleContract: Clause[] = [
  ok(1, "Mietobjekt", "3.5-Zimmer-Wohnung an der Beispielstrasse 1, 8004 Zürich."),
  ok(2, "Mietbeginn", "Das Mietverhältnis beginnt am 1. November 2026."),
  ok(3, "Mietdauer", "Das Mietverhältnis ist unbefristet."),
  ok(4, "Mietzins", "Nettomietzins CHF 2'150.-, Nebenkosten akonto CHF 220.- pro Monat."),
  ok(5, "Zahlung", "Der Mietzins ist monatlich im Voraus zu bezahlen."),
  {
    id: "p6",
    paragraph: "§ 6",
    title: "Sicherheitsleistung",
    text: "Der Mieter leistet ein Mietzinsdepot von vier Monatsmieten (CHF 8'600.-).",
    status: "auffaellig",
    explanation: `Bei Wohnungen darf das Depot höchstens drei Monatsmieten betragen – in der Praxis meist inklusive Nebenkosten. Du musst also höchstens ${chf(maxDeposit)} hinterlegen, nicht ${chf(DEPOSIT)}.`,
    law: { article: "Art. 257e Abs. 2 OR", text: "Bei Wohnräumen darf die Sicherheit höchstens drei Monatszinse betragen." },
    action: "Bitte die Verwaltung schriftlich, das Depot auf drei Monatsmieten zu reduzieren. Den Brief haben wir vorbereitet.",
    headline: "Dein Depot ist zu hoch",
    letter: depositLetter,
  },
  ok(7, "Nebenkosten", "Die Nebenkosten werden jährlich nach Aufwand abgerechnet."),
  ok(8, "Heizung", "Heizung und Warmwasser sind in den Nebenkosten enthalten."),
  {
    id: "p9",
    paragraph: "§ 9",
    title: "Kleiner Unterhalt",
    text: "Reparaturen bis CHF 500.- pro Fall gehen zulasten des Mieters.",
    status: "auffaellig",
    explanation:
      "Kleine Mängel (z. B. Duschschlauch, Glühbirne) bezahlst du selbst. Eine feste Grenze von CHF 500.- pro Fall geht darüber hinaus.",
    law: { article: "Art. 259 OR", text: "Kleine Reinigungen und Ausbesserungen gehen zulasten des Mieters." },
  },
  ok(10, "Untermiete", "Untervermietung bedarf der schriftlichen Zustimmung der Vermieterin."),
  ok(11, "Haustiere", "Die Haltung von Kleintieren ist gestattet."),
  ok(12, "Kündigung", "Kündigungsfrist 3 Monate auf jedes Monatsende, ausser auf den 31. Dezember."),
  ok(13, "Hausordnung", "Die Hausordnung ist Bestandteil des Mietvertrags."),
  {
    id: "p15",
    paragraph: "§ 15",
    title: "Rückgabe",
    text: "Bei Auszug ist eine professionelle Endreinigung mit Abnahmegarantie zu beauftragen.",
    status: "pruefen",
    explanation: "Du musst die Wohnung sauber zurückgeben. Ob eine Firma mit Abnahmegarantie Pflicht ist, ist umstritten - kläre das vor dem Auszug.",
    law: { article: "Art. 267 OR", text: "Rückgabe im Zustand nach vertragsgemässem Gebrauch." },
  },
];
