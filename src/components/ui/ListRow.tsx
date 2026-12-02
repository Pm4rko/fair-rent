import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { IconTile } from "./IconTile";
import { cn, lift, press } from "./cn";

type Props = { icon: LucideIcon; title: string; subtitle?: string; href?: string; onClick?: () => void };

export function ListRow({ icon, title, subtitle, href, onClick }: Props) {
  const interactive = Boolean(href || onClick);
  const cls = cn(
    "flex min-h-[72px] w-full items-center gap-4 rounded-[16px] border border-line bg-paper px-4 py-3.5 text-left",
    interactive && "group hover:border-line-strong active:bg-surface/60",
    interactive && lift,
    interactive && press,
  );
  const content = (
    <>
      <IconTile icon={icon} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-base/6 font-semibold text-ink">{title}</span>
        {subtitle && <span className="t-body-s text-muted">{subtitle}</span>}
      </span>
      {interactive && (
        <ChevronRight
          size={20}
          className="shrink-0 text-ink-2 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
          aria-hidden
        />
      )}
    </>
  );
  if (href) return <Link href={href} className={cls}>{content}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{content}</button>;
  return <div className={cls}>{content}</div>;
}
