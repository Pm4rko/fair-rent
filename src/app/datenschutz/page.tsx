import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Datenschutzerklärung – FairRent" };

const p = "t-body";

export default function Datenschutz() {
  return (
    <LegalPage title="Datenschutzerklärung" updated="06.12.2026">
      <LegalSection title="Wer verantwortlich ist">
        <p className={p}>
          Verantwortlich für die Bearbeitung deiner Personendaten nach dem Datenschutzgesetz (DSG) ist:
          [Name und Adresse der verantwortlichen Stelle]. Fragen zum Datenschutz: [E-Mail-Adresse].
        </p>
      </LegalSection>
      <LegalSection title="Ohne Konto">
        <p className={p}>
          Deine Angaben im Mietvergleich, in der Anfechtung und bei der Mietzinserhöhung (Zimmer, Miete, Daten, Adresse der
          Wohnung) bleiben im sessionStorage deines Browsers und werden beim Schliessen des Tabs gelöscht. Sie gehen nicht an uns
          und nicht an Vermietende.
        </p>
      </LegalSection>
      <LegalSection title="Vertragsprüfung mit KI">
        <p className={p}>
          Lädst du einen eigenen Vertrag hoch, schicken wir die Datei verschlüsselt an unseren Server. Aus einem PDF lesen wir den
          Text selbst und schwärzen Namen, Adressen, Telefonnummern, E-Mail-Adressen, IBAN und AHV-Nummer, bevor die KI ihn prüft.
          Fotos liest die KI dafür einmal ungeschwärzt. Die KI ist Workers AI von Cloudflare. Sie nutzt die Daten nicht zum
          Training und behält sie nicht. Wir speichern weder die Datei noch den Text oder das Ergebnis. Um Missbrauch zu begrenzen,
          merken wir uns deine IP-Adresse eine Stunde lang im Arbeitsspeicher (höchstens zehn Prüfungen pro Stunde).
        </p>
      </LegalSection>
      <LegalSection title="Mit Konto">
        <p className={p}>
          Wenn du ein Konto erstellst, speichern wir deine E-Mail-Adresse, einen Passwort-Hash, deinen Fortschritt (Vergleich,
          Stand der Anfechtung, nie die Vertragsdatei) und gewünschte Fristerinnerungen. Zweck:
          dein Fortschritt auf jedem Gerät und, wenn du willst, Erinnerungen an Fristen.
        </p>
      </LegalSection>
      <LegalSection title="Fachperson und Zahlungen">
        <p className={p}>
          Fragst du eine Fachperson an, geben wir deine E-Mail-Adresse, deine Nachricht und ob du den reduzierten Preis willst an
          sie weiter, damit sie dir antworten kann. Bei einer Zahlung (Begleitung, Spende) verarbeitet der Zahlungsanbieter
          deine Zahlungsdaten, wir erhalten nur Betrag und Bestätigung. Im Testmodus wird nichts weitergeleitet und nichts
          belastet.
        </p>
      </LegalSection>
      <LegalSection title="Miete teilen">
        <p className={p}>
          Teilst du deine Miete, speichern wir Kanton, Zimmerzahl, Nettomiete, das Jahr des Mietbeginns und, wenn du sie angibst,
          Nebenkosten, Wohnfläche und ob die Wohnung gemeinnützig vermietet oder möbliert ist. Der Eintrag hat keinen Bezug zu
          deinem Konto. Am Konto merken wir uns nur das Jahr, damit jede Person einmal pro Jahr zählt. Werte zeigen wir nur
          zusammengefasst und erst ab zehn Beiträgen pro Kanton und Zimmerzahl.
        </p>
      </LegalSection>
      <LegalSection title="Wer mitarbeitet und wo die Daten liegen">
        <p className={p}>
          Hosting: Vercel Inc. (USA), Server in Dublin (Irland). Datenbank für Konten und geteilte Mieten: Turso (USA), Server in
          Dublin (Irland). Vertragsprüfung: Cloudflare Inc. (USA), weltweites Netz ohne festen Standort. Daten können deshalb in die
          USA gelangen. [Garantie für die Bekanntgabe ins Ausland mit den Anbietern klären und hier nennen, z. B. Swiss-US Data
          Privacy Framework oder Standardvertragsklauseln.]
        </p>
      </LegalSection>
      <LegalSection title="Wie lange">
        <p className={p}>
          Sitzungen laufen nach 30 Tagen ab. Dein Konto und alle zugehörigen Daten bleiben, bis du es löschst; die Löschung erfolgt
          sofort. Geteilte Mieten bleiben, weil sie niemandem mehr zugeordnet werden können.
        </p>
      </LegalSection>
      <LegalSection title="Deine Rechte">
        <p className={p}>
          Du kannst Auskunft über deine Daten verlangen, sie berichtigen lassen und dein Konto jederzeit unter «Mein FairRent»
          selbst löschen. Wir verwenden kein Tracking, keine Analyse-Werkzeuge, keine Werbe-Cookies und geben keine Daten an
          Vermietende weiter.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
