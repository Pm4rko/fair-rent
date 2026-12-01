import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { cn, press } from "./cn";

type Common = { variant: "primary" | "secondary" | "ghost" | "lime"; size?: "l" | "m"; arrow?: boolean };
// With `href` it renders a Link and takes link props (aria-*, data-*, onClick …); button-only props like `disabled` are a type error.
type Props =
  | (Common & Omit<ComponentProps<typeof Link>, "href"> & { href: string })
  | (Common & ComponentProps<"button"> & { href?: undefined });

const variants = {
  primary: "bg-ink text-paper hover:bg-ink-2",
  secondary: "bg-paper text-ink border border-line-strong hover:border-ink",
  ghost: "text-ink hover:bg-surface",
  lime: "bg-mark text-ink hover:brightness-95",
};

export function Button({ variant, size = "l", arrow, className, children, ...rest }: Props) {
  const cls = cn(
    "t-button inline-flex items-center justify-center gap-2.5 rounded-button whitespace-nowrap select-none",
    "disabled:pointer-events-none disabled:opacity-40",
    size === "l" ? "h-14 px-6" : "h-12 px-5",
    variants[variant],
    press,
    className,
  );
  const content = (
    <>
      {children}
      {arrow && <ArrowRight size={18} strokeWidth={2.25} aria-hidden />}
    </>
  );
  if (rest.href !== undefined) return <Link {...rest} className={cls}>{content}</Link>;
  return <button type="button" {...rest} className={cls}>{content}</button>;
}
