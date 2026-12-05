"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { authClient } from "@/lib/auth-client";

type Mode = "anmelden" | "registrieren";
const MIN = 10;

const copy = {
  anmelden: { submit: "Anmelden", autocomplete: "current-password", error: "E-Mail oder Passwort stimmt nicht." },
  registrieren: {
    submit: "Konto erstellen",
    autocomplete: "new-password",
    // Never say whether the address already has an account.
    error: "Das Konto konnte nicht erstellt werden. Hast du schon eines? Dann melde dich an oder setze dein Passwort zurück.",
  },
} as const;

/** Sign-in and sign-up with email and password. Errors are generic on purpose: no hint whether an email is registered. */
export function AuthForm({ mode, redirectTo }: { mode: Mode; redirectTo: string }) {
  const router = useRouter();
  const id = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<{ email?: string; password?: string }>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: typeof fieldError = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Bitte gib eine gültige E-Mail-Adresse an.";
    if (mode === "registrieren" && password.length < MIN) errs.password = `Mindestens ${MIN} Zeichen.`;
    if (mode === "anmelden" && !password) errs.password = "Bitte gib dein Passwort ein.";
    setFieldError(errs);
    setError(null);
    if (Object.keys(errs).length) {
      document.getElementById(`${id}-${errs.email ? "email" : "password"}`)?.focus();
      return;
    }
    setBusy(true);
    const body = { email: email.trim(), password };
    const res = mode === "anmelden" ? await authClient.signIn.email(body) : await authClient.signUp.email({ ...body, name: "" });
    setBusy(false);
    if (res.error) {
      const { status } = res.error;
      // 4xx about the input keep the careful wording (it never says whether an address has an account); a server or
      // origin problem says so, instead of sending the person to «reset your password» for nothing.
      if (status >= 500 || status === 403) console.error("auth failed", status, res.error.code);
      return setError(
        status === 429
          ? "Zu viele Versuche. Bitte warte eine Minute."
          : status >= 500 || status === 403
            ? `Das hat auf unserer Seite nicht geklappt (Fehler ${status}). Bitte versuch es später nochmals.`
            : copy[mode].error,
      );
    }
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {error && (
        <p role="alert" className="t-body-s flex items-start gap-2 rounded-[12px] bg-bad-soft p-3 text-bad">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      <Field
        id={`${id}-email`}
        label="E-Mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldError.email}
      />
      <div className="relative">
        <Field
          id={`${id}-password`}
          label="Passwort"
          type={show ? "text" : "password"}
          autoComplete={copy[mode].autocomplete}
          hint={mode === "registrieren" ? `Mindestens ${MIN} Zeichen. Ein Satz aus mehreren Wörtern ist sicher und gut zu merken.` : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldError.password}
          className="[&_input]:pr-12"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Passwort verbergen" : "Passwort anzeigen"}
          aria-pressed={show}
          className="tap absolute top-[34px] right-1.5 grid size-11 place-items-center rounded-[10px] text-ink-2 hover:text-ink"
        >
          {show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
        </button>
      </div>
      {mode === "anmelden" && (
        <Link href="/passwort-vergessen" className="link-draw -mt-2 inline-flex min-h-11 items-center self-start text-sm/5 font-medium text-green-ink">
          <span className="ld">Passwort vergessen?</span>
        </Link>
      )}
      <Button type="submit" variant="primary" disabled={busy} className="w-full">
        {copy[mode].submit}
      </Button>
      {mode === "registrieren" && (
        <Notice tone="demo" title="Testmodus">
          Es werden keine E-Mails verschickt; eine Bestätigung ist im Testmodus nicht nötig.
        </Notice>
      )}
    </form>
  );
}
