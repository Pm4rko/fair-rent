import { Box, Flame, Gavel, KeyRound, LogOut, Wrench, type LucideIcon } from "lucide-react";

export type Article = {
  slug: string;
  title: string;
  teaser: string;
  icon: LucideIcon;
  status: "live" | "bald";
  sections: { heading: string; text: string }[];
  law: { article: string; text: string }[];
  cta?: { label: string; href: string };
};

const soon = (slug: string, title: string, teaser: string, icon: LucideIcon): Article => ({
  slug,
  title,
  teaser,
  icon,
  status: "bald",
  sections: [],
  law: [],
});

export const articles: Article[] = [
  {
    slug: "anfangsmiete",
    title: "Anfangsmiete anfechten",
    teaser: "30 Tage nach Übernahme zum Anfechten",
    icon: Gavel,
    status: "live",
    sections: [
      {
        heading: "Wann ist das möglich?",
        text:
          "Du kannst die Anfangsmiete innert 30 Tagen nach der Übernahme der Wohnung bei der Schlichtungsbehörde anfechten. " +
          "Das geht, wenn du den Vertrag wegen einer persönlichen oder familiären Notlage oder wegen Wohnungsmangel am Ort unterschreiben musstest – " +
          "oder wenn die Miete gegenüber der Vormiete deutlich erhöht wurde. Die Behörde prüft dann, ob die Miete missbräuchlich ist.",
      },
      {
        heading: "Was ist das amtliche Formular?",
        text:
          "In einigen Kantonen, zum Beispiel Zürich, muss die Vermieterin die Anfangsmiete bei Vertragsbeginn mit einem amtlichen Formular mitteilen (Formularpflicht). " +
          "Darauf steht in der Regel auch die Miete der Vormieterin oder des Vormieters. Fehlt das Formular, lohnt es sich, eine Fachperson oder eine Beratungsstelle zu fragen.",
      },
      {
        heading: "Wie läuft das Verfahren?",
        text:
          "Du reichst dein Gesuch bei der Schlichtungsbehörde deines Kantons ein. Diese lädt dich und die Vermieterin zu einer Verhandlung ein und versucht, eine Einigung zu finden. " +
          "Im Schlichtungsverfahren in Mietsachen gibt es keine Verfahrenskosten (Art. 113 ZPO).",
      },
      {
        heading: "Bin ich vor einer Kündigung geschützt?",
        text:
          "Eine Kündigung, die während des Verfahrens ausgesprochen wird, kannst du anfechten. Dieser Schutz gilt auch noch bis drei Jahre nach dem Verfahren, wenn du im Verfahren weitgehend recht bekommen hast oder ihr euch geeinigt habt (Art. 271a OR).",
      },
      {
        heading: "Was muss ich in der Zwischenzeit tun?",
        text:
          "Zahle die vereinbarte Miete weiter wie bisher. Nur die Schlichtungsbehörde oder ein Gericht kann die Miete herabsetzen – oder ihr einigt euch.",
      },
    ],
    law: [
      {
        article: "Art. 270 OR",
        text:
          "Die Anfangsmiete kann innert 30 Tagen nach Übernahme der Wohnung als missbräuchlich angefochten werden – bei einer Notlage, wegen der Lage auf dem Wohnungsmarkt " +
          "oder wenn sie gegenüber der Vormiete erheblich erhöht wurde. Kantone mit Wohnungsmangel können ein amtliches Formular vorschreiben.",
      },
      {
        article: "Art. 271a OR",
        text:
          "Eine Kündigung der Vermieterin ist anfechtbar, wenn sie während eines mietrechtlichen Verfahrens ausgesprochen wird – und unter bestimmten Umständen auch bis drei Jahre danach.",
      },
    ],
    cta: { label: "Anfechtung prüfen", href: "/anfechtung" },
  },
  {
    slug: "depot",
    title: "Depot",
    teaser: "Höchstens 3 Monatsmieten",
    icon: KeyRound,
    status: "live",
    sections: [
      {
        heading: "Wie viel ist erlaubt?",
        text:
          "Bei Wohnungen darf das Depot (Mietkaution) höchstens drei Monatsmieten betragen. Gemeint sind drei Monatsmieten – in der Praxis meist inklusive Nebenkosten.",
      },
      {
        heading: "Wo liegt das Geld?",
        text:
          "Die Vermieterin muss das Depot bei einer Bank auf einem Sparkonto hinterlegen, das auf deinen Namen lautet. Bar an die Vermieterin zahlen oder auf ihr eigenes Konto überweisen musst du nicht.",
      },
      {
        heading: "Was tun, wenn es höher ist?",
        text:
          "Bitte die Vermieterin oder die Verwaltung schriftlich, das Depot auf drei Monatsmieten zu reduzieren. Bleibt sie dabei, kann dir eine Fachperson oder eine Beratungsstelle weiterhelfen.",
      },
      {
        heading: "Wann bekomme ich es zurück?",
        text:
          "Nach dem Ende des Mietverhältnisses gibt die Bank das Depot frei, wenn du und die Vermieterin zustimmen. " +
          "Macht die Vermieterin innert einem Jahr nach Mietende keine Forderung rechtlich geltend, kannst du das Geld direkt von der Bank zurückverlangen.",
      },
    ],
    law: [
      {
        article: "Art. 257e OR",
        text:
          "Ein Depot in Geld muss auf einem Spar- oder Depotkonto auf den Namen der Mieterin oder des Mieters hinterlegt werden. Bei Wohnungen sind höchstens drei Monatszinse erlaubt.",
      },
    ],
    cta: { label: "Mietvertrag prüfen", href: "/vertrag" },
  },
  soon("nebenkosten", "Nebenkosten", "Was abgerechnet werden darf", Flame),
  soon("maengel", "Mängel", "Was die Vermieterin reparieren muss", Wrench),
  soon("kuendigung", "Kündigung", "Fristen und Termine", LogOut),
  soon("auszug", "Auszug", "Abnahme, Reinigung, Schäden", Box),
];

export const getArticle = (slug: string): Article | undefined => articles.find((a) => a.slug === slug);
