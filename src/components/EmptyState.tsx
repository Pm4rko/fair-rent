import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Props = { title: string; text: string; href: string; cta: string };

/** Shown when a later step is opened without the data from the start of its flow. */
export function EmptyState({ title, text, href, cta }: Props) {
  return (
    <Card className="flex max-w-[560px] flex-col items-start gap-4">
      <h1 className="t-h2">{title}</h1>
      <p className="t-body text-ink-2">{text}</p>
      <Button variant="primary" arrow href={href} className="mt-2 w-full lg:w-auto">
        {cta}
      </Button>
    </Card>
  );
}
