import Link from "next/link";
import { ClicksAnalyticsCharts } from "@/components/clicks/clicks-analytics-charts";
import {
  averageClicksPerLinkFootnote,
  DashboardStatCard,
  percentOfTotal,
} from "@/components/dashboard/dashboard-stat-card";
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { TagRankingCard } from "@/components/clicks/tag-ranking-card";
import type { ClicksAnalytics } from "@/lib/clicks/get-clicks-analytics";
import type { TopTagSlice } from "@/lib/dashboard/chart-types";
import { DASHBOARD_DESCRIPTION } from "@/lib/dashboard/dashboard-tab";
import {
  BarChart3Icon,
  ChartBarIcon,
  Link2Icon,
  MousePointerClickIcon,
  PlusIcon,
  SparklesIcon,
  TagsIcon,
  TrophyIcon,
  TrendingDownIcon,
} from "lucide-react";

/** Quantas tags cabem no card “Cliques por tag”. */
const CLICKS_BY_TAG_LIMIT = 4;

type ClicksMetricsViewProps = {
  analytics: ClicksAnalytics;
  /** Quantidade de links por tag. */
  linksByTag: TopTagSlice[];
};

function topLinkFootnote(
  slug: string | null,
  title: string | null,
  maxClicks: number,
): string | null {
  if (maxClicks <= 0 || !slug) return "Nenhum clique registrado ainda";
  const label = title?.trim() || slug;
  return `Líder: ${label}`;
}

function formatAverageValue(average: number): number {
  if (average >= 10) return Math.round(average);
  return Math.round(average * 10) / 10;
}

export function ClicksMetricsView({
  analytics,
  linksByTag,
}: ClicksMetricsViewProps) {
  const averageRounded = formatAverageValue(analytics.averageClicksPerLink);
  const clicksByTag = analytics.tagSlices
    .filter((tag) => tag.tagId !== null && tag.clicks > 0)
    .slice(0, CLICKS_BY_TAG_LIMIT)
    .map((tag) => ({ name: tag.tagName, value: tag.clicks }));

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[88rem] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
      <PageIntro
        title="Dashboard"
        description={DASHBOARD_DESCRIPTION}
        className="mb-4 sm:mb-5"
        actions={
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/links/new" />}
          >
            <PlusIcon className="size-4" />
            Novo link
          </Button>
        }
      />

      <DashboardTabs active="cliques" />

      <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 sm:[&>*:last-child]:col-span-2 lg:grid-cols-12 lg:[&>*]:col-span-3 lg:[&>*:nth-child(n+5)]:col-span-4">
        <DashboardStatCard
          title="Total de cliques"
          description="Soma de todos os acessos aos links curtos"
          value={analytics.totalClicks}
          icon={MousePointerClickIcon}
          href="/links"
          footnote={averageClicksPerLinkFootnote(
            analytics.totalClicks,
            analytics.totalLinks,
          )}
        />
        <DashboardStatCard
          title="Links com cliques"
          description="Pelo menos um acesso registrado"
          value={analytics.linksWithClicks}
          icon={SparklesIcon}
          href="/links"
          footnote={percentOfTotal(
            analytics.linksWithClicks,
            analytics.totalLinks,
          )}
        />
        <DashboardStatCard
          title="Links sem cliques"
          description="Nenhum acesso ao /r/slug ainda"
          value={analytics.linksWithoutClicks}
          icon={TrendingDownIcon}
          href="/links"
          footnote={percentOfTotal(
            analytics.linksWithoutClicks,
            analytics.totalLinks,
          )}
        />
        <DashboardStatCard
          title="Média por link"
          description="Cliques divididos pelo total de links"
          value={averageRounded}
          icon={BarChart3Icon}
          footnote={
            analytics.totalLinks > 0
              ? `${analytics.totalClicks.toLocaleString("pt-BR")} cliques · ${analytics.totalLinks.toLocaleString("pt-BR")} links`
              : null
          }
        />
        <DashboardStatCard
          title="Recorde"
          description="Maior volume em um único link"
          value={analytics.maxClicks}
          icon={TrophyIcon}
          footnote={topLinkFootnote(
            analytics.topLinkSlug,
            analytics.topLinkTitle,
            analytics.maxClicks,
          )}
        />
        <TagRankingCard
          title="Links por tag"
          description="Tags com mais links cadastrados"
          icon={TagsIcon}
          items={linksByTag.map((tag) => ({
            name: tag.tagName,
            value: tag.count,
          }))}
          emptyMessage="Nenhum link com tag ainda"
        />
        <TagRankingCard
          title="Cliques por tag"
          description="Tags com mais acessos"
          icon={ChartBarIcon}
          items={clicksByTag}
          emptyMessage="Nenhum clique em links com tag"
        />
      </section>

      <ClicksAnalyticsCharts
        tagSlices={analytics.tagSlices}
        topLinks={analytics.topLinks}
        bucketSlices={analytics.bucketSlices}
        engagementSlices={analytics.engagementSlices}
        totalLinks={analytics.totalLinks}
      />

      <p className="text-center text-xs text-muted-foreground">
        <Link2Icon className="mr-1 inline size-3.5 align-text-bottom" />
        Edite destinos e QR Codes em{" "}
        <Link
          href="/links"
          className="font-medium text-foreground underline-offset-2 hover:underline"
        >
          Links
        </Link>
        ; organize por{" "}
        <Link
          href="/tags"
          className="font-medium text-foreground underline-offset-2 hover:underline"
        >
          Tags
        </Link>{" "}
        para acompanhar os gráficos por etiqueta.
      </p>
    </div>
  );
}
