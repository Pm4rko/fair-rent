import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Cookie-Einstellungen – FairRent" };

const p = "t-body";

export default function Cookies() {
  return (
    <LegalPage title="Cookie-Einstellungen" updated="03.12.2026">
      <LegalSection title="Kurz gesagt">
        <p className={p}>
          FairRent setzt keine Tracking- oder Werbe-Cookies. Deshalb gibt es hier nichts ein- oder auszuschalten und kein
          Zustimmungsbanner.
        </p>
      </LegalSection>
      <LegalSection title="Das einzige Cookie">
        <p className={p}>
          Nur wenn du dich anmeldest, setzen wir ein technisch notwendiges Sitzungs-Cookie (<code>better-auth.session_token</code>). Es
          hält dich angemeldet, ist für Skripte nicht lesbar (HttpOnly), wird nur über HTTPS gesendet und läuft nach 30 Tagen oder beim
          Abmelden ab.
        </p>
      </LegalSection>
      <LegalSection title="Daten im Browser">
        <p className={p}>
          Deine Eingaben im Vergleich und in der Anfechtung speichern wir ohne Konto im sessionStorage deines Browsers. Sie werden
          beim Schliessen des Tabs gelöscht.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
