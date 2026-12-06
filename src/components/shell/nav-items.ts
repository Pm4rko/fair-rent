import { BarChart3, CircleHelp, FileText, Gavel, Home, type LucideIcon } from "lucide-react";

export type NavItem = { key: string; href: string; label: string; short?: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { key: "start", href: "/", label: "Start", icon: Home },
  { key: "vergleich", href: "/vergleich", label: "Miete vergleichen", short: "Vergleich", icon: BarChart3 },
  { key: "vertrag", href: "/vertrag", label: "Vertrag prüfen", short: "Vertrag", icon: FileText },
  { key: "anfechten", href: "/anfechtung", label: "Miete anfechten", short: "Anfechten", icon: Gavel },
  { key: "hilfe", href: "/hilfe", label: "Mietrecht-Hilfe", short: "Hilfe", icon: CircleHelp },
];

/** Nav key for a pathname, matched on the first path segment; '' when no item matches. */
export function activeKey(pathname: string): string {
  const first = "/" + pathname.split("/")[1];
  if (first === "/naechste-schritte" || first === "/beratung") return "hilfe";
  return navItems.find((i) => i.href === first)?.key ?? "";
}
