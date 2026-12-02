import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-[10px]">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--ink)" />
        <rect x="7" y="9" width="18" height="6" rx="3" fill="var(--amber)" />
        <rect x="7" y="17" width="10" height="6" rx="3" fill="var(--paper)" />
      </svg>
      <span className="text-[21px]/7 font-extrabold tracking-[-0.02em] text-ink">FairRent</span>
    </Link>
  );
}
