import { ChartLine, Database, FileText, LayoutDashboard, Settings, Sparkles, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/overview", label: "Overview", description: "Performance at a glance", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", description: "Trends and category performance", icon: ChartLine },
  { href: "/datasets", label: "Datasets", description: "Import and manage order data", icon: Database },
  { href: "/reports", label: "Reports", description: "Export filtered reports", icon: FileText },
  { href: "/insights", label: "AI Insights", description: "Automated findings from your data", icon: Sparkles },
  { href: "/settings", label: "Settings", description: "Workspace preferences", icon: Settings },
];

/** Routes reachable from the profile menu rather than the sidebar. */
const SECONDARY_PAGES: NavItem[] = [
  { href: "/profile", label: "Profile", description: "Your account and personal details", icon: UserRound },
];

export function findNavItem(pathname: string): NavItem {
  return [...NAV_ITEMS, ...SECONDARY_PAGES].find((item) => pathname.startsWith(item.href)) ?? NAV_ITEMS[0];
}
