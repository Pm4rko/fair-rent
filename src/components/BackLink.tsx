"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

type Props = { href: string; children: string; historyBack?: boolean };

/** The one back link (44 px circle). `historyBack`: go back in the browser history if there is one, else to `href`. */
export function BackLink({ href, children, historyBack }: Props) {
  const router = useRouter();
  return (
    <Link
      href={href}
      transitionTypes={["nav-back"]}
      onClick={(e) => {
        if (historyBack && window.history.length > 1) {
          e.preventDefault();
          router.back();
        }
      }}
      className="group inline-flex h-11 items-center gap-3 self-start rounded-full pr-2 text-base/6 font-semibold text-ink"
    >
      <span className="grid size-11 place-items-center rounded-full border border-line bg-paper transition-colors duration-100 group-hover:border-forest">
        <ChevronLeft size={20} strokeWidth={2} aria-hidden />
      </span>
      {children}
    </Link>
  );
}
