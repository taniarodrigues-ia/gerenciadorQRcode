import Link from "next/link";
import { DashboardAnalyticsCharts } from "@/components/dashboard/dashboard-analytics-charts";
import {
  DashboardFilterBar,
  DashboardFiltersProvider,
} from "@/components/dashboard/dashboard-filters";
import { DownloadDashboardPdfButton } from "@/components/dashboard/download-dashboard-pdf-button";
import {
  captureIgnoreProps,
  DASHBOARD_PDF_RECENT_ID,
  DASHBOARD_PDF_REGION_ID,
} from "@/lib/dashboard/capture";
import { hasDashboardFilters } from "@/lib/dashboard/dashboard-filters";
import { PageIntro } from "@/components/layout/page-intro";
import { Badge } from "@/components/ui/badge";
import { OdometerNumber } from "@/components/ui/odometer-number";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardStats } from "@/lib/dashboard/get-dashboard-stats";
import {
  formatLinkDateTime,
  getLinkExpirationStatus,
} from "@/lib/links/link-status";
import { getShortLinkPrefix } from "@/lib/utils";
import {
  dashboardChartCardClassName,
  elevatedAccentCardClassName,
  hoverRowClass,
  hoverTransitionClass,
  qrTheme3dOnHoverClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";
import {
  AlertTriangleIcon,
  ClockIcon,
  Link2Icon,
  PlusIcon,
  MousePointerClickIcon,
  SparklesIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type DashboardViewProps = {
  stats: DashboardStats;
};

type StatCardProps = {
  title: string;
  description: string;
  value: number;
  icon: LucideIcon;
  href?: string;
  footnote?: string | null;
  alertTone?: boolean;
};

function StatCard({
  title,
  description,
  value,
  icon: Icon,
  href,
  footnote,
  alertTone,
}: StatCardProps) {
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

function percentOfTotal(value: number, total: number): string | null {
  if (total <= 0) return null;
  return `${Math.round((value / total) * 100)}% do total`;
}

function averageClicksPerLink(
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

function linkLabel(title: string | null, slug: string) {
  return title?.trim() || slug;
}

function expirationBadgeText(expiresAt: string | null): string | null {
  const status = getLinkExpirationStatus(expiresAt);
  if (status === "none") return null;
  if (status === "expired") return "Expirado";
  return `Expira em ${formatLinkDateTime(expiresAt!)}`;
}

export function DashboardView({ stats }: DashboardViewProps) {
  const shortPrefix = getShortLinkPrefix();
  const filtered = hasDashboardFilters(stats.filters);

  return (
    <DashboardFiltersProvider
      filters={stats.filters}
      enabled={stats.crossFilterAvailable}
    >
      <div className="mx-auto flex w-full min-w-0 max-w-[88rem] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <PageIntro
          title="Dashboard"
          description="Visão geral dos seus links encurtados, QR Codes e expirações."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <DownloadDashboardPdfButton tagNames={stats.filterTagNames} />
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/links/new" />}
              >
                <PlusIcon className="size-4" />
                Novo link
              </Button>
            </div>
          }
        />

        <DashboardFilterBar tagNames={stats.filterTagNames} />

        <div id={DASHBOARD_PDF_REGION_ID}>
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total de links"
              description="Links encurtados cadastrados"
              value={stats.totalLinks}
              icon={Link2Icon}
              href="/links"
            />
            <StatCard
              title="Ativos"
              description="Disponíveis para acesso"
              value={stats.activeCount}
              icon={SparklesIcon}
              href="/links"
              footnote={percentOfTotal(stats.activeCount, stats.totalLinks)}
            />
            <StatCard
              title="Com expiração"
              description="Links com data limite"
              value={stats.withExpirationCount}
              icon={ClockIcon}
              href="/links"
              footnote={percentOfTotal(
                stats.withExpirationCount,
                stats.totalLinks,
              )}
            />
            <StatCard
              title="Expirados"
              description="QR codes inativos"
              value={stats.expiredCount}
              icon={AlertTriangleIcon}
              href="/links"
              footnote={percentOfTotal(stats.expiredCount, stats.totalLinks)}
              alertTone
            />
            <StatCard
              title="Cliques"
              description="Acessos aos links curtos (/r/slug)"
              value={stats.totalClicks}
              icon={MousePointerClickIcon}
              href="/links"
              footnote={averageClicksPerLink(
                stats.totalClicks,
                stats.totalLinks,
              )}
            />
          </div>

          <DashboardAnalyticsCharts
            linksCreatedDaily={stats.linksCreatedDaily}
            linkStatusSlices={stats.linkStatusSlices}
            topTags={stats.topTags}
          />
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(17.5rem,20rem)] lg:gap-5">
          <Card
            id={DASHBOARD_PDF_RECENT_ID}
            className={cn(
              elevatedAccentCardClassName(),
              "ring-0 [--card-spacing:--spacing(6)]",
            )}
          >
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-4">
              <div className="space-y-1">
                <CardTitle className="text-base font-semibold">
                  Links recentes
                </CardTitle>
                <CardDescription className="text-xs">
                  {filtered
                    ? "Últimos cadastros com os filtros aplicados"
                    : "Últimos cadastros no sistema"}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/links" />}
                {...captureIgnoreProps}
              >
                Ver todos
              </Button>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              {stats.recentLinks.length === 0 ? (
                <p className="px-6 pb-4 text-center text-sm text-muted-foreground">
                  {filtered
                    ? "Nenhum link com esses filtros."
                    : "Nenhum link cadastrado ainda."}
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {stats.recentLinks.map((link) => {
                    const shortUrl = `${shortPrefix}${link.slug}`;
                    const expText = expirationBadgeText(link.expiresAt);
                    const isExpired =
                      getLinkExpirationStatus(link.expiresAt) === "expired";
                    const primaryTag = link.tags[0];

                    return (
                      <li
                        key={link.id}
                        className={cn(
                          "mx-2 flex flex-col gap-2.5 rounded-lg px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:py-4",
                          hoverTransitionClass,
                          hoverRowClass,
                        )}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="font-semibold leading-snug text-foreground">
                            {linkLabel(link.title, link.slug)}
                          </p>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            {shortUrl}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Criado em {formatLinkDateTime(link.createdAt)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:max-w-[14rem] sm:justify-end">
                          {primaryTag ? (
                            <Badge
                              variant="secondary"
                              className="border-transparent bg-rose-50 font-normal text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                            >
                              {primaryTag.name}
                            </Badge>
                          ) : null}
                          {expText ? (
                            <Badge
                              variant="secondary"
                              className={cn(
                                "max-w-full truncate font-normal",
                                isExpired
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-muted text-muted-foreground",
                              )}
                              title={expText}
                            >
                              {expText}
                            </Badge>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card
            className={cn(
              elevatedAccentCardClassName(),
              "ring-0 [--card-spacing:--spacing(5)] lg:sticky lg:top-[calc(4rem+1px)]",
            )}
          >
            <CardHeader className="space-y-1 pb-3">
              <CardTitle className="text-base font-semibold">
                Ações rápidas
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Atalhos para o fluxo mais usado no dia a dia.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 pt-0 pb-5">
              <Button
                size="default"
                className="h-10 w-full justify-center"
                nativeButton={false}
                render={<Link href="/links/new" />}
              >
                <PlusIcon className="size-4" />
                Cadastrar novo link
              </Button>
              <Button
                variant="outline"
                size="default"
                className="h-10 w-full justify-center"
                nativeButton={false}
                render={<Link href="/links" />}
              >
                Gerenciar links
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardFiltersProvider>
  );
}
