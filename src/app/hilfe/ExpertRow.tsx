"use client";

import { Users } from "lucide-react";
import { EXPERT_PRICE, useExpertDialog } from "@/components/shell/ExpertDialog";
import { ListRow } from "@/components/ui/ListRow";

export function ExpertRow() {
  const { open } = useExpertDialog();
  return <ListRow icon={Users} title="Fachperson fragen" subtitle={EXPERT_PRICE} onClick={() => open("allgemein")} />;
}
