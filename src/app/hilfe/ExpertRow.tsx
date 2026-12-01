"use client";

import { Users } from "lucide-react";
import { useExpertDialog } from "@/components/shell/ExpertDialog";
import { ListRow } from "@/components/ui/ListRow";

export function ExpertRow() {
  const { open } = useExpertDialog();
  return <ListRow icon={Users} title="Fachperson fragen" subtitle="Antwort innert 2 Werktagen" onClick={() => open("allgemein")} />;
}
