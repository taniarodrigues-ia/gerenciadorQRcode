import Link from "next/link";
import type { LucideIcon } from "lucide-react";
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

type TagRankingCardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** Já ordenado do maior para o menor. */
  items: { name: string; value: number }[];
  emptyMessage: string;
};

/** Card com as principais tags e uma barra proporcional à maior. */
export function TagRankingCard({
  title,
  description,
  icon: Icon,
  items,
  emptyMessage,
}: TagRankingCardProps) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <Link
      href="/tags"
      className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card
        className={cn(
          dashboardChartCardClassName(),
          "dashboard-stat-card group h-full ring-0 [--card-spacing:--spacing(5)]",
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
              )}
            >
              <Icon className="size-4" />
            </span>
          </div>

          {items.length === 0 ? (
            <p className="text-xs text-muted-foreground">{emptyMessage}</p>
          ) : (
            <ul className="space-y-1.5">
              {items.map((item) => (
                <li
                  key={item.name}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 text-xs"
                >
                  <span className="truncate" title={item.name}>
                    {item.name}
                  </span>
                  <span
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                    aria-hidden
                  >
                    <span
                      className="block h-full rounded-full bg-primary/40 transition-colors group-hover:bg-primary"
                      style={{ width: `${(item.value / max) * 100}%` }}
                    />
                  </span>
                  <span className="min-w-8 text-right font-semibold tabular-nums">
                    {item.value.toLocaleString("pt-BR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
