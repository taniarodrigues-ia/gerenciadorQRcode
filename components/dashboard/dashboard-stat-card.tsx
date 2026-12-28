import Link from "next/link";
import { OdometerNumber } from "@/components/ui/odometer-number";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import {
  dashboardChartCardClassName,
  qrTheme3dOnHoverClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type DashboardStatCardProps = {
  title: string;
  description: string;
  value: number;
  icon: LucideIcon;
  href?: string;
  footnote?: string | null;
  alertTone?: boolean;
};

export function DashboardStatCard({
  title,
  description,
  value,
  icon: Icon,
  href,
  footnote,
  alertTone,
}: DashboardStatCardProps) {
  const isAlert = Boolean(alertTone && value > 0);

  const card = (
    <Card
      className={cn(
        dashboardChartCardClassName(),
        "dashboard-stat-card group ring-0 [--card-spacing:--spacing(5)]",
        href && "h-full",
        isAlert && "dashboard-stat-card-alert ring-destructive/20",
      )}
    >
      <CardContent className="flex h-full flex-col justify-between gap-3 py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold leading-tight">
              <span className="dashboard-stat-card-mark" aria-hidden />
              {title}
            </CardTitle>
            <CardDescription className="mt-1 text-xs leading-snug">
              {description}
            </CardDescription>
          </div>
          <span
            className={cn(
              qrTheme3dOnHoverClass,
              "dashboard-stat-card-icon flex size-9 shrink-0 items-center justify-center rounded-xl ring-1",
              isAlert && "dashboard-stat-card-icon-alert",
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <div className="space-y-1">
          <p
            className={cn(
              "text-[1.75rem] font-bold leading-none tabular-nums tracking-tight transition-colors sm:text-[2rem]",
              isAlert
                ? "text-foreground group-hover:text-destructive"
                : "text-foreground group-hover:text-primary",
            )}
          >
            <OdometerNumber value={value} />
          </p>
          {footnote ? (
            <p
              className={cn(
                "text-xs",
                isAlert ? "text-destructive/80" : "text-muted-foreground",
              )}
            >
              {footnote}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );

  if (!href) {
    return card;
  }

  return (
    <Link
      href={href}
      className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {card}
    </Link>
  );
}

export function percentOfTotal(value: number, total: number): string | null {
  if (total <= 0) return null;
  return `${Math.round((value / total) * 100)}% do total`;
}

export function averageClicksPerLinkFootnote(
  clicks: number,
  totalLinks: number,
): string | null {
  if (totalLinks <= 0) return null;
  const average = clicks / totalLinks;
  const formatted =
    average >= 10
      ? Math.round(average).toLocaleString("pt-BR")
      : average.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  return `Média de ${formatted} por link`;
}
