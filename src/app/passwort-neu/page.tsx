import type { Metadata } from "next";
import { PreviewUnavailable } from "@/components/account/PreviewUnavailable";
import { IS_PREVIEW } from "@/lib/preview";
import { AuthShell } from "@/components/account/AuthShell";
import { NewPasswordForm } from "@/components/account/ResetForms";

export const metadata: Metadata = { title: "Neues Passwort – FairRent" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PasswortNeu({ searchParams }: Props) {
  const token = (await searchParams).token;
  return (
    <AuthShell title="Neues Passwort">
      {IS_PREVIEW ? <PreviewUnavailable /> : <NewPasswordForm token={typeof token === "string" ? token : null} />}
    </AuthShell>
  );
}
