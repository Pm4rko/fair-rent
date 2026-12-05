"use client";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Option } from "@/components/ui/Option";

const kinds = {
  anfangsmiete: { href: "/anfechtung", title: "Anfangsmiete", description: "Du bist neu eingezogen und findest die Miete zu hoch. Frist: 30 Tage nach Einzug." },
  erhoehung: { href: "/anfechtung/erhoehung", title: "Mietzinserhöhung", description: "Deine Vermieterin erhöht die Miete. Frist: 30 Tage nach Erhalt der Mitteilung." },
};

/** «Miete anfechten» has two flows; each has its own page, the choice switches between them. */
export function KindPicker({ current, className }: { current: keyof typeof kinds; className?: string }) {
  const router = useRouter();
  return (
    <Card as="section" className={className}>
      <fieldset className="flex flex-col gap-3">
        <legend className="t-h3 mb-4">Was möchtest du anfechten?</legend>
        {(Object.keys(kinds) as (keyof typeof kinds)[]).map((k) => (
          <Option
            key={k}
            name="art"
            value={k}
            checked={k === current}
            onChange={() => router.push(kinds[k].href)}
            title={kinds[k].title}
            description={kinds[k].description}
          />
        ))}
      </fieldset>
    </Card>
  );
}
