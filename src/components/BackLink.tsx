import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="group inline-flex h-11 items-center gap-3 self-start rounded-full pr-2 text-base/6 font-semibold text-ink">
      <span className="grid size-11 place-items-center rounded-full border border-line bg-paper transition-colors duration-100 group-hover:border-ink">
        <ChevronLeft size={20} strokeWidth={2} aria-hidden />
      </span>
      {children}
    </Link>
  );
}
