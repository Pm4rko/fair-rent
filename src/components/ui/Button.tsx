"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { MagneticLabel, MagnetProvider, useMagnetic } from "@/components/motion/Magnetic";
import { cn, press } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "accent";
type Common = { variant: Variant; size?: "l" | "m"; arrow?: boolean; magnetic?: boolean };
// With `href` it renders a Link and takes link props (aria-*, data-*, onClick …); button-only props like `disabled` are a type error.
type Props =
  | (Common & Omit<ComponentProps<typeof Link>, "href"> & { href: string })
  | (Common & ComponentProps<"button"> & { href?: undefined });

const variants: Record<Variant, string> = {
  primary: "bg-forest text-paper hover:bg-ink",
  secondary: "bg-paper text-ink border border-line-strong hover:border-forest",
  ghost: "text-ink hover:bg-surface",
  accent: "bg-green text-paper hover:bg-forest",
};

export function Button({ variant, size = "l", arrow, magnetic, className, children, ...rest }: Props) {
  // Large filled buttons are the page's main actions: they lean toward the pointer (mouse only, never under reduced motion).
  const wantsMagnet = magnetic ?? (size === "l" && (variant === "primary" || variant === "accent"));
  const { magnet, ref, props: magnetProps } = useMagnetic();
  const live = wantsMagnet ? magnetProps : {};
  const cls = cn(
    "group t-button inline-flex items-center justify-center gap-2.5 rounded-button whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,box-shadow,scale] duration-150 ease-out",
    "disabled:pointer-events-none disabled:opacity-40",
    size === "l" ? "h-14 px-6" : "h-12 px-5",
    variants[variant],
    press,
    className,
  );
  const content = (
    <MagnetProvider magnet={wantsMagnet ? magnet : null}>
      <MagneticLabel>
        {children}
        {arrow && (
          <ArrowRight
            size={18}
            strokeWidth={2.25}
            aria-hidden
            className="transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-[3px]"
          />
        )}
      </MagneticLabel>
    </MagnetProvider>
  );
  const elRef = wantsMagnet ? ref : undefined;
  if (rest.href !== undefined)
    return (
      <Link {...rest} {...live} ref={elRef} className={cls}>
        {content}
      </Link>
    );
  return (
    <button type="button" {...rest} {...live} ref={elRef} className={cls}>
      {content}
    </button>
  );
}
