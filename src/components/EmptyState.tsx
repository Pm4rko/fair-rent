import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

/** `level`: h2 when the page already has its own h1 (e.g. the challenge pages with PageTop). */
type Props = { title: string; text: string; href: string; cta: string; level?: "h1" | "h2" };

/** Shown when a later step is opened without the data from the start of its flow. */
export function EmptyState({ title, text, href, cta, level: H = "h1" }: Props) {
  return (
    <Card className="flex max-w-[560px] flex-col items-start gap-4">
      <H className="t-h2">{title}</H>
      <p className="t-body text-ink-2">{text}</p>
      <Button variant="primary" arrow href={href} className="mt-2 w-full lg:w-auto">
        {cta}
      </Button>
    </Card>
  );
}
