import { AlertTriangle, CheckCircle2, Clock, Info, XCircle } from "lucide-react";
import type { ReactNode } from "react";

const tones = {
  ok: { cls: "bg-green-soft text-forest", Icon: CheckCircle2 },
  warn: { cls: "bg-warn-soft text-warn", Icon: AlertTriangle },
  bad: { cls: "bg-bad-soft text-bad", Icon: XCircle },
  info: { cls: "bg-green-soft text-forest", Icon: Info },
  frist: { cls: "bg-warn-soft text-warn", Icon: Clock },
};

export function Badge({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { cls, Icon } = tones[tone];
  return (
    <span className={`t-caption inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 whitespace-nowrap ${cls}`}>
      <Icon size={14} strokeWidth={2.25} aria-hidden className="shrink-0" />
      {children}
    </span>
  );
}
