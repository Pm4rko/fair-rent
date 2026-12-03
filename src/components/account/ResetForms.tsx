"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { authClient } from "@/lib/auth-client";

/** Asks for a reset link. Always the same answer, whether or not the address has an account. */
export function RequestResetForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    await authClient.requestPasswordReset({ email: email.trim(), redirectTo: "/passwort-neu" });
    setSent(true);
  }
  if (sent)
    return (
      <div className="flex flex-col gap-4" aria-live="polite">
        <p className="t-body">Wenn es zu dieser Adresse ein Konto gibt, ist eine E-Mail mit einem Link unterwegs.</p>
        <Notice tone="demo" title="Testmodus">
          Im Testmodus werden keine E-Mails verschickt.
        </Notice>
      </div>
    );
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field label="E-Mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button type="submit" variant="primary" className="w-full">
        Link senden
      </Button>
    </form>
  );
}

/** Sets a new password from the link's token. */
export function NewPasswordForm({ token }: { token: string | null }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (!token)
    return (
      <p className="t-body">
        Dieser Link ist unvollständig oder abgelaufen.{" "}
        <Link href="/passwort-vergessen" className="link-draw font-semibold text-green-ink">
          <span className="ld">Neuen Link anfordern</span>
        </Link>
      </p>
    );
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 10) return setError("Mindestens 10 Zeichen.");
    const res = await authClient.resetPassword({ newPassword: password, token: token! });
    if (res.error) return setError("Der Link ist abgelaufen. Bitte fordere einen neuen an.");
    router.push("/anmelden");
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field
        label="Neues Passwort"
        type="password"
        autoComplete="new-password"
        hint="Mindestens 10 Zeichen."
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={error ?? undefined}
      />
      <Button type="submit" variant="primary" className="w-full">
        Passwort speichern
      </Button>
    </form>
  );
}
