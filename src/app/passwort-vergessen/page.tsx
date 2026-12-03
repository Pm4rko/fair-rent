import type { Metadata } from "next";
import { AuthShell } from "@/components/account/AuthShell";
import { RequestResetForm } from "@/components/account/ResetForms";

export const metadata: Metadata = { title: "Passwort vergessen – FairRent" };

export default function PasswortVergessen() {
  return (
    <AuthShell title="Passwort vergessen" lead="Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.">
      <RequestResetForm />
    </AuthShell>
  );
}
