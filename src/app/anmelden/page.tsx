import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/account/AuthForm";
import { PreviewUnavailable } from "@/components/account/PreviewUnavailable";
import { IS_PREVIEW } from "@/lib/preview";
import { AuthShell } from "@/components/account/AuthShell";
import { safeRedirect } from "@/lib/redirect";

export const metadata: Metadata = { title: "Anmelden – FairRent" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Anmelden({ searchParams }: Props) {
  // The static preview has no request: reading searchParams would make the page dynamic, and it has no form anyway.
  const back = IS_PREVIEW ? undefined : (await searchParams).zurueck;
  const redirectTo = safeRedirect(typeof back === "string" ? back : null);
  return (
    <AuthShell
      title="Anmelden"
      lead="Dein Fortschritt, deine Fristen und geteilte Mieten – auf jedem Gerät."
      footer={
        <>
          Noch kein Konto?{" "}
          <Link href={`/registrieren?zurueck=${encodeURIComponent(redirectTo)}`} className="link-draw font-semibold text-green-ink">
            <span className="ld">Konto erstellen</span>
          </Link>
        </>
      }
    >
      {IS_PREVIEW ? <PreviewUnavailable /> : <AuthForm mode="anmelden" redirectTo={redirectTo} />}
    </AuthShell>
  );
}
