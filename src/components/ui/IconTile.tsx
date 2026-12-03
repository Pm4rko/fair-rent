import type { LucideIcon } from "lucide-react";

const tones = {
  surface: "bg-surface text-ink",
  yellow: "bg-yellow-deep text-forest",
  warn: "bg-yellow-soft text-warn",
  green: "bg-green-soft text-forest",
  bad: "bg-bad-soft text-bad",
};

type Props = { icon: LucideIcon; tone?: keyof typeof tones; size?: 36 | 44 | 48 };

export function IconTile({ icon: Icon, tone = "surface", size = 44 }: Props) {
  return (
    <span
      className={`grid shrink-0 place-items-center ${size === 36 ? "rounded-[10px]" : "rounded-[12px]"} ${tones[tone]}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Icon size={size === 48 ? 22 : size === 36 ? 18 : 20} strokeWidth={1.75} />
    </span>
  );
}
