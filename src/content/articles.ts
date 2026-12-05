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
  {
    slug: "nebenkosten",
    title: "Nebenkosten",
    teaser: "Was abgerechnet werden darf",
    icon: Flame,
    status: "live",
    sections: [
      {
        heading: "Was darf verrechnet werden?",
        text:
          "Nebenkosten sind Kosten für Leistungen rund um die Wohnung, zum Beispiel Heizung und Warmwasser. Du musst sie nur bezahlen, wenn sie im Mietvertrag einzeln aufgeführt sind. " +
          "Was dort nicht ausdrücklich steht, ist in der Miete enthalten.",
      },
      {
        heading: "Akonto oder Pauschale?",
        text:
          "Zahlst du Akonto, muss die Vermieterin mindestens einmal im Jahr abrechnen, und es zählen nur die tatsächlichen Kosten. " +
          "Bei einer Pauschale muss der Betrag dem Durchschnitt der letzten drei Jahre entsprechen. Reparaturen, Erneuerung und Abschreibung der Heizung gehören nie in die Abrechnung.",
      },
      {
        heading: "Darf ich die Belege sehen?",
        text:
          "Ja. Du darfst eine genaue Abrechnung verlangen und die Originalbelege einsehen. Eine feste Frist dafür nennt das Gesetz nicht. Prüfe die Abrechnung trotzdem bald, solange alles noch greifbar ist.",
      },
    ],
    law: [
      { article: "Art. 257a OR", text: "Nebenkosten schuldest du nur, wenn sie im Vertrag besonders vereinbart sind." },
      { article: "Art. 257b OR", text: "Verrechnet werden dürfen nur die tatsächlichen Kosten. Auf Verlangen musst du die Belege einsehen können." },
      { article: "Art. 4 VMWG", text: "Mit Akonto wird mindestens einmal im Jahr abgerechnet. Eine Pauschale richtet sich nach dem Durchschnitt aus drei Jahren." },
      { article: "Art. 8 VMWG", text: "Du kannst eine detaillierte Abrechnung verlangen und die Originalunterlagen einsehen." },
    ],
  },
  {
    slug: "maengel",
    title: "Mängel",
    teaser: "Was die Vermieterin reparieren muss",
    icon: Wrench,
    status: "live",
    sections: [
      {
        heading: "Sofort melden",
        text:
          "Melde einen Mangel sofort, am besten schriftlich mit Datum und Foto. Wer einen Mangel nicht meldet, kann für den Schaden haften, der daraus entsteht. " +
          "Kleine Reinigungen und Ausbesserungen nach Ortsgebrauch, zum Beispiel ein neuer Duschschlauch, zahlst du selbst.",
      },
      {
        heading: "Was du verlangen kannst",
        text:
          "Die Vermieterin muss grössere Mängel beheben. Solange die Wohnung nur eingeschränkt brauchbar ist, kannst du verlangen, dass die Miete herabgesetzt wird, " +
          "und zwar ab dem Tag, an dem sie vom Mangel wusste. Entsteht dir ein Schaden, kannst du Schadenersatz verlangen.",
      },
      {
        heading: "Wenn nichts passiert",
        text:
          "Setze schriftlich eine angemessene Frist und kündige an, dass du sonst die Miete hinterlegst. Danach zahlst du die Miete bei der Stelle, die dein Kanton dafür bestimmt hat. " +
          "Innert 30 Tagen musst du dich dann an die Schlichtungsbehörde wenden, sonst geht das Geld an die Vermieterin.",
      },
    ],
    law: [
      { article: "Art. 257g OR", text: "Mängel, die du nicht selbst beheben musst, meldest du der Vermieterin sofort." },
      { article: "Art. 259 OR", text: "Kleine Reinigungen und Ausbesserungen nach Ortsgebrauch zahlst du selbst." },
      { article: "Art. 259d OR", text: "Bei einem Mangel kannst du eine Herabsetzung der Miete verlangen, ab dem Tag, an dem die Vermieterin davon wusste." },
      { article: "Art. 259g OR", text: "Nach schriftlicher Frist und Ankündigung darfst du die Miete hinterlegen." },
      { article: "Art. 259h OR", text: "Nach der Hinterlegung musst du innert 30 Tagen an die Schlichtungsbehörde gelangen." },
    ],
  },
  {
    slug: "kuendigung",
    title: "Kündigung",
    teaser: "Fristen, Form und deine Rechte",
    icon: LogOut,
    status: "live",
    sections: [
      {
        heading: "Form und Frist",
        text:
          "Kündigen müssen beide Seiten schriftlich. Die Vermieterin muss dafür das amtliche Formular des Kantons verwenden, sonst ist die Kündigung nichtig. " +
          "Für Wohnungen gilt eine Frist von drei Monaten auf einen ortsüblichen Termin, wenn der Vertrag nichts Längeres vorsieht. Wird ein Termin verpasst, gilt die Kündigung auf den nächsten.",
      },
      {
        heading: "Wehren innert 30 Tagen",
        text:
          "Du kannst verlangen, dass die Vermieterin die Kündigung begründet. Hältst du sie für unfair, zum Beispiel als Rache für eine berechtigte Forderung, " +
          "kannst du sie innert 30 Tagen nach Erhalt bei der Schlichtungsbehörde anfechten.",
      },
      {
        heading: "Mehr Zeit zum Suchen",
        text:
          "Trifft dich die Kündigung hart, kannst du eine Erstreckung verlangen, bei Wohnungen insgesamt höchstens vier Jahre. " +
          "Willst du selbst früher ausziehen, bist du nur frei, wenn du eine zumutbare und zahlungsfähige Nachmieterin vorschlägst.",
      },
    ],
    law: [
      { article: "Art. 266c OR", text: "Für Wohnungen gilt eine Kündigungsfrist von drei Monaten auf einen ortsüblichen Termin." },
      { article: "Art. 266l OR", text: "Die Kündigung muss schriftlich sein. Die Vermieterin braucht das amtliche Formular." },
      { article: "Art. 266o OR", text: "Eine Kündigung ohne die vorgeschriebene Form ist nichtig." },
      { article: "Art. 271 OR", text: "Eine Kündigung gegen Treu und Glauben ist anfechtbar. Auf Verlangen muss sie begründet werden." },
      { article: "Art. 273 OR", text: "Anfechtung und Erstreckung verlangst du innert 30 Tagen bei der Schlichtungsbehörde." },
      { article: "Art. 264 OR", text: "Wer früher auszieht, wird mit einer zumutbaren Nachmieterin frei." },
    ],
  },
  {
    slug: "auszug",
    title: "Auszug",
    teaser: "Abnahme, Schäden, Depot",
    icon: Box,
    status: "live",
    sections: [
      {
        heading: "Normale Abnützung zahlst du nicht",
        text:
          "Du gibst die Wohnung so zurück, wie sie nach normalem Gebrauch aussieht. Für normale Abnützung haftest du nicht. " +
          "Bei Schäden darüber hinaus zahlst du nur den Restwert, gerechnet nach der paritätischen Lebensdauertabelle von Mieter- und Hauseigentümerverband.",
      },
      {
        heading: "Die Abnahme",
        text:
          "Die Vermieterin muss die Wohnung bei der Rückgabe prüfen und Mängel sofort melden. Später entdeckt sie nur noch versteckte Mängel. " +
          "Das Abnahmeprotokoll musst du nicht unterschreiben: Mit deiner Unterschrift anerkennst du die aufgeführten Schäden.",
      },
      {
        heading: "Das Depot zurück",
        text:
          "Die Bank gibt das Depot frei, wenn du und die Vermieterin zustimmen. Macht die Vermieterin innert einem Jahr nach Ende des Mietverhältnisses keine Forderung rechtlich geltend, kannst du es allein zurückverlangen.",
      },
    ],
    law: [
      { article: "Art. 267 OR", text: "Die Wohnung wird im Zustand zurückgegeben, der sich aus dem vertragsgemässen Gebrauch ergibt." },
      { article: "Art. 267a OR", text: "Die Vermieterin prüft bei der Rückgabe und meldet Mängel sofort, sonst verliert sie ihre Ansprüche (ausser bei versteckten Mängeln)." },
      { article: "Art. 257e OR", text: "Ohne rechtliche Forderung innert einem Jahr nach Mietende gibt die Bank das Depot an dich frei." },
    ],
  },
];

export const getArticle = (slug: string): Article | undefined => articles.find((a) => a.slug === slug);
