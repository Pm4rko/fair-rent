"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { authClient } from "@/lib/auth-client";

/** «Anmelden» when signed out, «Mein FairRent» when signed in. Desktop: text button; phone: round icon button. */
export function AccountButton({ compact = false }: { compact?: boolean }) {
  const { data } = authClient.useSession();
  const signedIn = !!data?.user;
  const href = signedIn ? "/konto" : "/anmelden";
  const label = signedIn ? "Mein FairRent" : "Anmelden";
  if (compact)
    return (
      <Link href={href} aria-label={label} className="tap grid size-11 place-items-center rounded-full bg-surface text-forest hover:bg-line">
        <UserRound size={20} strokeWidth={2} aria-hidden />
      </Link>
    );
  return (
    <Button variant="ghost" size="m" href={href}>
      <UserRound size={18} strokeWidth={2} aria-hidden />
      {label}
    </Button>
  );
}
