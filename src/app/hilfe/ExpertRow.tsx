"use client";

import { Users } from "lucide-react";
import { EXPERT_ANSWER_TIME, useExpertDialog } from "@/components/shell/ExpertDialog";
import { ListRow } from "@/components/ui/ListRow";

export function ExpertRow() {
  const { open } = useExpertDialog();
  return <ListRow icon={Users} title="Fachperson fragen" subtitle={EXPERT_ANSWER_TIME} onClick={() => open("allgemein")} />;
}
