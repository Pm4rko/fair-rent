"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "motion/react";
import { cn } from "@/components/ui/cn";
import { activeKey, navItems } from "./nav-items";

export function TabBar() {
  const current = activeKey(usePathname());
  return (
    <nav
      aria-label="Hauptnavigation"
      className="glass fixed inset-x-0 bottom-0 z-30 border-t border-line pb-[env(safe-area-inset-bottom)] [view-transition-name:tab-bar] lg:hidden"
    >
      <ul className="flex px-1">
        {navItems.map(({ key, href, label, short, icon: Icon }) => {
          const active = key === current;
          return (
            <li key={key} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[60px] flex-col items-center justify-center gap-1 pt-1.5 pb-1 text-xs/4",
                  active ? "font-semibold text-ink" : "font-medium text-muted",
                )}
              >
                <span className={cn("tap relative grid h-8 w-14 place-items-center", active && "text-ink")} aria-hidden>
                  {/* One pill shared by all tabs: it glides to the new tab instead of blinking. */}
                  {active && <m.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-green-soft" />}
                  <Icon size={22} strokeWidth={active ? 2.25 : 1.75} className="relative" />
                </span>
                {short ?? label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
