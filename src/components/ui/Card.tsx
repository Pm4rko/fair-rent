import type { ElementType, ReactNode } from "react";
import { cn, lift } from "./cn";

type Props = { as?: ElementType; highlight?: "warn" | "ink"; interactive?: boolean; className?: string; children: ReactNode };

export function Card({ as: Tag = "div", highlight, interactive, className, children }: Props) {
  return (
    <Tag
      className={cn(
        "rounded-card border border-line bg-paper p-5 lg:p-7",
        highlight === "warn" && "border-yellow bg-yellow-soft",
        highlight === "ink" && "border-ink",
        interactive && lift,
        className,
      )}
    >
      {children}
    </Tag>
  );
}
