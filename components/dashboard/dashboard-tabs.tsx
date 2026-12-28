import Link from "next/link";
import { LayoutDashboardIcon, MousePointerClickIcon } from "lucide-react";
import {
  DASHBOARD_CLICKS_HREF,
  type DashboardTab,
} from "@/lib/dashboard/dashboard-tab";
import { cn } from "@/lib/utils";

const TABS = [
  {
    id: "visao-geral",
    label: "Visão geral",
    href: "/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    id: "cliques",
    label: "Cliques",
    href: DASHBOARD_CLICKS_HREF,
    icon: MousePointerClickIcon,
  },
] as const satisfies readonly { id: DashboardTab; [key: string]: unknown }[];

/** Seletor abaixo do título: alterna o conteúdo do dashboard. */
export function DashboardTabs({ active }: { active: DashboardTab }) {
  return (
    <nav
      aria-label="Seções do dashboard"
      className="mb-6 inline-flex w-fit divide-x divide-border self-start overflow-hidden rounded-lg border border-border bg-card shadow-xs"
    >
      {TABS.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            scroll={false}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2 px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
              isActive
                ? "bg-primary/10 text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <tab.icon
              className={cn("size-4", isActive && "text-primary")}
              aria-hidden
            />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
