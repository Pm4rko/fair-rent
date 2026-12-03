import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/account/AuthForm";
import { PreviewUnavailable } from "@/components/account/PreviewUnavailable";
import { IS_PREVIEW } from "@/lib/preview";
import { AuthShell } from "@/components/account/AuthShell";
import { safeRedirect } from "@/lib/redirect";

export const metadata: Metadata = { title: "Konto erstellen – FairRent" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Registrieren({ searchParams }: Props) {
  // The static preview has no request: reading searchParams would make the page dynamic, and it has no form anyway.
  const back = IS_PREVIEW ? undefined : (await searchParams).zurueck;
  const redirectTo = safeRedirect(typeof back === "string" ? back : null);
  return (
    <AuthShell
      title="Konto erstellen"
      lead="Freiwillig und gratis. Alles in FairRent funktioniert auch ohne Konto."
      footer={
        <>
          <p>
            Schon ein Konto?{" "}
            <Link href={`/anmelden?zurueck=${encodeURIComponent(redirectTo)}`} className="link-draw font-semibold text-green-ink">
              <span className="ld">Anmelden</span>
            </Link>
          </p>
          <p className="mt-2">
            Mit dem Konto akzeptierst du die{" "}
            <Link href="/nutzungsbedingungen" className="link-draw text-green-ink">
              <span className="ld">Nutzungsbedingungen</span>
            </Link>{" "}
            und die{" "}
            <Link href="/datenschutz" className="link-draw text-green-ink">
              <span className="ld">Datenschutzerklärung</span>
            </Link>
            .
          </p>
        </>
      }
    >
      {IS_PREVIEW ? <PreviewUnavailable /> : <AuthForm mode="registrieren" redirectTo={redirectTo} />}
    </AuthShell>
  );
}
