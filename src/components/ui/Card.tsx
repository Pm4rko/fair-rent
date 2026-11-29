import type { ElementType, ReactNode } from "react";
import { cn } from "./cn";

type Props = { as?: ElementType; highlight?: "warn" | "ink"; className?: string; children: ReactNode };

export function Card({ as: Tag = "div", highlight, className, children }: Props) {
  return (
    <Tag
      className={cn(
        "rounded-card bg-paper p-5 shadow-card lg:p-7",
        highlight === "warn" && "border-[1.5px] border-warn/50",
        highlight === "ink" && "border-[1.5px] border-ink",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
