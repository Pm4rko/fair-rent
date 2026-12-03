import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { WORDMARK_PATH } from "./wordmark-path";

export function Logo() {
  return (
    <Link href="/" aria-label="FairRent – Startseite" className="inline-flex h-11 items-center gap-2.5 rounded-[10px]">
      <BrandMark size={36} tile />
      <svg viewBox="0 -71 343 72" className="h-[18px] w-auto lg:h-5" aria-hidden focusable="false">
        <path d={WORDMARK_PATH} fill="var(--forest)" />
      </svg>
    </Link>
  );
}
