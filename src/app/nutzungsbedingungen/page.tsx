import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Nutzungsbedingungen – FairRent" };

const p = "t-body";

export default function Nutzungsbedingungen() {
  return (
    <LegalPage title="Nutzungsbedingungen" updated="06.12.2026">
      <LegalSection title="Was FairRent ist">
        <p className={p}>
          FairRent hilft Mietenden in der Schweiz, ihre Miete einzuordnen, ihren Mietvertrag zu verstehen und eine Anfechtung
          vorzubereiten. FairRent ersetzt keine Rechtsberatung. Bei Unsicherheit wende dich an eine Fachperson, den Mieterverband
          oder die Schlichtungsbehörde.
        </p>
      </LegalSection>
      <LegalSection title="Vergleichswerte">
        <p className={p}>
          Der Mietvergleich nutzt Durchschnittswerte des Bundesamts für Statistik (Strukturerhebung 2024) für bestehende
          Mietverhältnisse. Sie sind ein Anhaltspunkt, kein Beweis für eine missbräuchliche Miete.
        </p>
      </LegalSection>
      <LegalSection title="Vertragsprüfung mit KI">
        <p className={p}>
          Die Prüfung eigener Verträge macht eine KI anhand des Mietrechts (OR und VMWG). Sie kann sich irren oder etwas übersehen.
          Lade nur Verträge hoch, an denen du selbst beteiligt bist. Das Ergebnis ist eine Einschätzung, keine Rechtsberatung;
          lass wichtige Punkte von einer Beratungsstelle bestätigen.
        </p>
      </LegalSection>
      <LegalSection title="Testmodus">
        <p className={p}>
          Solange FairRent im Testmodus läuft, werden keine Zahlungen ausgeführt, keine E-Mails versendet und keine Anfragen an
          Fachpersonen weitergeleitet. Entsprechende Stellen sind in der App gekennzeichnet.
        </p>
      </LegalSection>
      <LegalSection title="Konto">
        <p className={p}>
          Ein Konto ist freiwillig. Du bist für die Geheimhaltung deines Passworts verantwortlich und kannst dein Konto jederzeit
          löschen.
        </p>
      </LegalSection>
      <LegalSection title="Haftung">
        <p className={p}>
          Wir prüfen Inhalte sorgfältig, übernehmen aber keine Gewähr für Vollständigkeit und Richtigkeit. Die Haftung ist im
          gesetzlich zulässigen Rahmen ausgeschlossen. Es gilt Schweizer Recht.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
