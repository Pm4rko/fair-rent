import type { LucideIcon } from "lucide-react";

const tones = { surface: "bg-surface text-ink", amber: "bg-amber text-forest", warn: "bg-warn-soft text-warn" };

type Props = { icon: LucideIcon; tone?: keyof typeof tones; size?: 44 | 48 };

export function IconTile({ icon: Icon, tone = "surface", size = 44 }: Props) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-[12px] ${tones[tone]}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Icon size={size === 48 ? 22 : 20} strokeWidth={1.75} />
    </span>
  );
}
