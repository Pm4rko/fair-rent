"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { authClient } from "@/lib/auth-client";
import { deleteAccountAction } from "@/app/konto/actions";
import { useFlow } from "@/state/FlowProvider";
import { forgetAccountProgress } from "./AccountSync";

export function SignOutButton() {
  const router = useRouter();
  const { dispatch } = useFlow();
  return (
    <Button
      variant="secondary"
      size="m"
      onClick={async () => {
        await authClient.signOut();
        forgetAccountProgress(dispatch);
        router.push("/");
        router.refresh();
      }}
    >
      <LogOut size={18} aria-hidden />
      Abmelden
    </Button>
  );
}

/** Deleting is final, so it asks for the word «LÖSCHEN» rather than a quick «OK». */
export function DeleteAccount() {
  const router = useRouter();
  const { dispatch } = useFlow();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    const r = await deleteAccountAction(text);
    setBusy(false);
    if ("error" in r) return setError(r.error === "invalid" ? "Bitte tippe LÖSCHEN, um zu bestätigen." : "Bitte melde dich nochmals an.");
    forgetAccountProgress(dispatch);
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <Button variant="ghost" size="m" onClick={() => setOpen(true)} className="!text-bad hover:bg-bad-soft">
        <Trash2 size={18} aria-hidden />
        Konto löschen
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Konto endgültig löschen?">
        <p>
          Wir löschen sofort dein Konto, deinen gespeicherten Fortschritt und deine Erinnerungen. Das lässt sich nicht rückgängig
          machen. Anonym geteilte Mieten bleiben, weil sie nicht mit dir verbunden sind.
        </p>
        <Field
          className="mt-5"
          label="Zum Bestätigen LÖSCHEN eintippen"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          error={error ?? undefined}
        />
        <Button variant="primary" onClick={confirm} disabled={busy || text.trim() !== "LÖSCHEN"} className="mt-5 w-full !bg-bad hover:!bg-[color-mix(in_srgb,var(--bad)_86%,black)]">
          Konto löschen
        </Button>
      </Dialog>
    </>
  );
}
