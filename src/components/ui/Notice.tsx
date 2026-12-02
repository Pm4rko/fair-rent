import { AlertTriangle, CheckCircle2, Info, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

const tones = {
  info: { box: "bg-green-soft", accent: "text-forest", Icon: Info },
  vertrauen: { box: "bg-surface", accent: "text-ink", Icon: ShieldCheck },
  demo: { box: "bg-warn-soft", accent: "text-warn", Icon: AlertTriangle },
  erfolg: { box: "bg-green-soft", accent: "text-forest", Icon: CheckCircle2 },
  // neutral advice (e.g. «Eher kein Grund»): not a warning and not a test-mode notice
  hinweis: { box: "bg-surface", accent: "text-ink", Icon: Info },
};

type Props = { tone: keyof typeof tones; title?: string; children: ReactNode };

export function Notice({ tone, title, children }: Props) {
  const { box, accent, Icon } = tones[tone];
  return (
    <div className={`flex gap-3 rounded-[16px] p-4 lg:px-5 ${box}`}>
      <Icon size={20} className={`mt-0.5 shrink-0 ${accent}`} aria-hidden />
      <div className="t-body-s text-ink-2">
        {title && <p className={`text-base/6 mb-0.5 font-semibold ${accent}`}>{title}</p>}
        {children}
      </div>
    </div>
  );
}
