import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Datenschutzerklärung – FairRent" };

const p = "t-body";

export default function Datenschutz() {
  return (
    <LegalPage title="Datenschutzerklärung" updated="03.12.2026">
      <LegalSection title="Wer verantwortlich ist">
        <p className={p}>
          Verantwortlich für die Bearbeitung deiner Personendaten im Sinne des Datenschutzgesetzes (DSG) ist:
          [Name und Adresse der verantwortlichen Stelle]. Fragen zum Datenschutz: [E-Mail-Adresse].
        </p>
      </LegalSection>
      <LegalSection title="Ohne Konto">
        <p className={p}>
          Deine Angaben im Mietvergleich und in der Anfechtung (Zimmer, Miete, Mietbeginn, Adresse der Wohnung) bleiben in
          deinem Browser (sessionStorage) und werden beim Schliessen des Tabs gelöscht. Sie werden nicht an uns oder an
          Vermieter übertragen. Einen hochgeladenen Mietvertrag lesen wir im Testmodus nicht aus; er bleibt auf deinem Gerät.
        </p>
      </LegalSection>
      <LegalSection title="Mit Konto">
        <p className={p}>
          Wenn du ein Konto erstellst, speichern wir deine E-Mail-Adresse, einen verschlüsselten Passwort-Hash, deinen
          gespeicherten Fortschritt (Vergleich, Stand der Anfechtung, gekaufte Vertragsdetails – nie die Vertragsdatei) und
          gewünschte Fristerinnerungen. Zweck: dir deinen Fortschritt auf jedem Gerät anzuzeigen und dich auf Wunsch an Fristen zu
          erinnern.
        </p>
      </LegalSection>
      <LegalSection title="Miete teilen">
        <p className={p}>
          Wenn du deine Miete teilst, speichern wir Kanton, Zimmerzahl, Nettomiete und das Jahr des Mietbeginns – ohne Bezug zu
          deinem Konto. Wir zeigen solche Werte nur zusammengefasst und erst ab zehn Beiträgen pro Kanton und Zimmerzahl.
        </p>
      </LegalSection>
      <LegalSection title="Wo und wie lange">
        <p className={p}>
          Kontodaten liegen in einer Datenbank in der Schweiz oder im EU-Raum. Sitzungen laufen nach 30 Tagen ab. Dein Konto und alle
          zugehörigen Daten bleiben gespeichert, bis du es löschst; die Löschung erfolgt sofort.
        </p>
      </LegalSection>
      <LegalSection title="Deine Rechte">
        <p className={p}>
          Du kannst Auskunft über deine Daten verlangen, sie berichtigen lassen und dein Konto jederzeit unter «Mein FairRent»
          selbst löschen. Wir verwenden kein Tracking, keine Werbe-Cookies und geben keine Daten an Vermieter weiter.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
