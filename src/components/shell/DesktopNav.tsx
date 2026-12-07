"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartHandshake, MessageCircleQuestionMark } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { useExpertDialog } from "./ExpertDialog";
import { Logo } from "./Logo";
import { AccountButton } from "@/components/account/AccountButton";
import { activeKey, navItems } from "./nav-items";

/** Top bar: full link nav from 1024 px, below that logo + round «Fachperson» button (tabs live in TabBar). */
export function DesktopNav() {
  const path = usePathname();
  const current = activeKey(path);
  const { open } = useExpertDialog();

  return (
    <header className="site-header glass sticky top-0 z-30 border-b border-line [view-transition-name:site-header]">
      <div className="mx-auto flex h-14 w-full max-w-(--page) items-center justify-between gap-4 px-4 lg:h-[72px] lg:px-8 xl:gap-6">
        <Logo />
        <nav aria-label="Hauptnavigation" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems
              .filter((i) => i.key !== "start")
              .map(({ key, href, label }) => {
                const active = key === current;
                return (
                  <li key={key}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex h-11 items-center px-3.5 text-[15px]/5 transition-colors duration-150",
                        // Current page: a 2 px bar under the word. Others: the word darkens and a line draws under it.
                        active
                          ? "font-semibold text-ink after:absolute after:inset-x-3.5 after:bottom-1 after:h-0.5 after:rounded-full after:bg-ink"
                          : "text-ink-2 hover:text-ink",
                      )}
                    >
                      <span className={active ? undefined : "word-draw"}>{label}</span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </nav>
        {/* Wrapper toggles visibility: `hidden` on the Button itself would compete with its own `inline-flex`. */}
        <div className="hidden items-center gap-2 lg:flex">
          {/* Donations keep FairRent free (Mappe, Finanzierung): on every page, not only in the footer. Text from xl, where it fits. */}
          <Link
            href="/spenden"
            aria-current={path === "/spenden" ? "page" : undefined}
            className="group inline-flex h-11 items-center gap-2 rounded-full px-3 text-[15px]/5 font-semibold text-green-ink hover:bg-green-soft/50"
          >
            <HeartHandshake size={20} strokeWidth={2} aria-hidden />
            <span className="max-xl:sr-only">Spenden</span>
          </Link>
          <AccountButton />
          <Button variant="secondary" size="m" onClick={() => open()}>
            <MessageCircleQuestionMark size={18} strokeWidth={2} aria-hidden />
            Fachperson fragen
          </Button>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/spenden" aria-label="Spenden" className="tap grid size-11 place-items-center rounded-full bg-green-soft text-green-ink hover:bg-green-soft/70">
            <HeartHandshake size={20} strokeWidth={2} aria-hidden />
          </Link>
          <AccountButton compact />
          <button
            type="button"
            aria-label="Fachperson fragen"
            onClick={() => open()}
            className="tap grid size-11 place-items-center rounded-full bg-surface text-ink hover:bg-line"
          >
            {/* A question bubble, not a person: next to the account icon two people read as «sign in» twice. */}
            <MessageCircleQuestionMark size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}
