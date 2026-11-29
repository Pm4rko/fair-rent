import type { Clause } from "@/domain/contract/types";

const ok = (n: number, title: string, text: string): Clause => ({ id: `p${n}`, paragraph: `§ ${n}`, title, text, status: "ok" });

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
    explanation:
      "Bei Wohnungen darf das Depot höchstens drei Monatsmieten betragen. Du musst also maximal CHF 6'450.- hinterlegen - nicht CHF 8'600.-.",
    law: { article: "Art. 257e Abs. 2 OR", text: "Bei Wohnräumen darf die Sicherheit höchstens drei Monatszinse betragen." },
    action: "Bitte die Verwaltung schriftlich, das Depot auf drei Monatsmieten zu reduzieren. Den Brief haben wir vorbereitet.",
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
