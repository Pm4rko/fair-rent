import type { ElementType, ReactNode } from "react";
import { cn, lift } from "./cn";

type Props = { as?: ElementType; highlight?: "warn" | "ink"; interactive?: boolean; className?: string; children: ReactNode };

export function Card({ as: Tag = "div", highlight, interactive, className, children }: Props) {
  return (
    <Tag
      className={cn(
        "rounded-card bg-paper p-5 shadow-card lg:p-7",
        highlight === "warn" && "border-[1.5px] border-amber",
        highlight === "ink" && "border-[1.5px] border-forest",
        interactive && lift,
        className,
      )}
    >
      {children}
    </Tag>
  );
}
