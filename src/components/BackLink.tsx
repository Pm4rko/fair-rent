"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

// Pages visited inside the app this session. Empty after a reload or when arriving from another site.
// shortcut: a forward step to the page before the last one counts as "back", fine for one back link per page.
const visited: string[] = [];

/** Mounted once in the root layout: records in-app navigation for the back links. */
export function NavHistory() {
  const path = usePathname();
  useEffect(() => {
    if (visited.at(-2) === path) visited.pop();
    else if (visited.at(-1) !== path) visited.push(path);
  }, [path]);
  return null;
}

type Props = { href: string; children: string };

/** The one back link (44 px circle). «Zurück» goes one step back inside the app, or to `href` when the visit
 *  started on this page. A link named after its target («Alle Kantone») always goes to `href`. */
export function BackLink({ href, children }: Props) {
  const router = useRouter();
  return (
    <Link
      href={href}
      transitionTypes={["nav-back"]}
      onClick={(e) => {
        if (children === "Zurück" && visited.length > 1) {
          e.preventDefault();
          router.back();
        }
      }}
      className="group inline-flex h-11 items-center gap-3 self-start rounded-full pr-2 text-base/6 font-semibold text-ink"
    >
      <span className="tap grid size-11 place-items-center rounded-full border border-line bg-paper group-hover:border-ink group-hover:bg-green-soft/40">
        <ChevronLeft size={20} strokeWidth={2} className="nudge-back" aria-hidden />
      </span>
      {children}
    </Link>
  );
}
