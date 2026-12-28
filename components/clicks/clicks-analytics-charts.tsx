"use client";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { CopyChartImageButton } from "@/components/dashboard/copy-chart-image-button";
import { dashboardChartCardClassName } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";
import { useChartThemeKey } from "@/hooks/use-chart-theme-key";
import type {
  ClicksBucketSlice,
  ClicksEngagementSlice,
  ClicksTagSlice,
  ClicksTopLink,
} from "@/lib/clicks/get-clicks-analytics";
import { useMemo, useRef, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  LabelList,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

const DATA_LABEL_STYLE = {
  fill: "var(--foreground)",
  fontSize: 11,
  fontWeight: 600,
} as const;

function formatDataLabel(value: unknown): string {
  const n = Number(value);
  return Number.isFinite(n) && n !== 0 ? n.toLocaleString("pt-BR") : "";
}

function ChartCardTitle({ children }: { children: ReactNode }) {
  return (
    <CardTitle className="flex items-center gap-2.5 text-base font-semibold">
      <span className="dashboard-chart-card-mark" aria-hidden />
      {children}
    </CardTitle>
  );
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <p className="flex min-h-[200px] items-center justify-center text-center text-sm text-muted-foreground">
      {message}
    </p>
  );
}

const tagsClicksConfig = {
  clicks: {
    label: "Cliques",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const topLinksConfig = {
  clicks: {
    label: "Cliques",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const bucketsConfig = {
  linkCount: {
    label: "Links",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const engagementConfig = {
  with_clicks: {
    label: "Com cliques",
    color: "var(--chart-2)",
  },
  without_clicks: {
    label: "Sem cliques",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

type ClicksAnalyticsChartsProps = {
  tagSlices: ClicksTagSlice[];
  topLinks: ClicksTopLink[];
  bucketSlices: ClicksBucketSlice[];
  engagementSlices: ClicksEngagementSlice[];
  totalLinks: number;
};

function linkChartLabel(title: string | null, slug: string) {
  const label = title?.trim() || slug;
  return label.length > 28 ? `${label.slice(0, 26)}…` : label;
}

export function ClicksAnalyticsCharts({
  tagSlices,
  topLinks,
  bucketSlices,
  engagementSlices,
  totalLinks,
}: ClicksAnalyticsChartsProps) {
  const chartThemeKey = useChartThemeKey();
  const tagsCardRef = useRef<HTMLDivElement>(null);
  const topLinksCardRef = useRef<HTMLDivElement>(null);
  const engagementCardRef = useRef<HTMLDivElement>(null);
  const bucketsCardRef = useRef<HTMLDivElement>(null);

  const tagsChartData = useMemo(
    () =>
      tagSlices.map((row) => ({
        tag: row.tagName,
        tagId: row.tagId,
        clicks: row.clicks,
        linkCount: row.linkCount,
      })),
    [tagSlices],
  );

  const topLinksChartData = useMemo(
    () =>
      topLinks.map((row) => ({
        linkId: row.id,
        name: linkChartLabel(row.title, row.slug),
        clicks: row.clicks,
      })),
    [topLinks],
  );

  const bucketsChartData = useMemo(
    () =>
      bucketSlices.map((row) => ({
        label: row.label,
        linkCount: row.linkCount,
        clicks: row.clicks,
      })),
    [bucketSlices],
  );

  const engagementChartData = useMemo(
    () =>
      engagementSlices.map((row) => ({
        key: row.key,
        label: row.label,
        value: row.linkCount,
        clicks: row.clicks,
      })),
    [engagementSlices],
  );

  const engagementTotal = engagementChartData.reduce(
    (sum, row) => sum + row.value,
    0,
  );

  return (
    <>
      <div className="mb-6 grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Card
          ref={engagementCardRef}
          className={cn(
            dashboardChartCardClassName(),
            "ring-0 [--card-spacing:--spacing(5)]",
          )}
        >
          <CardHeader className="space-y-1 pb-2">
            <ChartCardTitle>Engajamento dos links</ChartCardTitle>
            <CardDescription className="text-xs">
              Quantos links já receberam pelo menos um clique no /r/slug.
            </CardDescription>
            <CardAction>
              <CopyChartImageButton
                targetRef={engagementCardRef}
                chartName="Engajamento dos links"
              />
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            {engagementTotal === 0 ? (
              <ChartEmptyState message="Nenhum link cadastrado." />
            ) : (
              <ChartContainer
                key={`engagement-${chartThemeKey}`}
                config={engagementConfig}
                className="mx-auto aspect-square h-[min(260px,52vw)] w-full max-h-[280px]"
              >
                <PieChart>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        hideLabel
                        formatter={(value, _name, item) => {
                          const clicks = Number(
                            (item.payload as { clicks?: number }).clicks ?? 0,
                          );
                          return `${(item.payload as { label: string }).label}: ${Number(value).toLocaleString("pt-BR")} links · ${clicks.toLocaleString("pt-BR")} cliques`;
                        }}
                      />
                    }
                  />
                  <Pie
                    data={engagementChartData}
                    dataKey="value"
                    nameKey="label"
                    innerRadius="58%"
                    outerRadius="82%"
                    paddingAngle={2}
                    stroke="var(--dashboard-chart-card-bg, var(--card))"
                    strokeWidth={2}
                  >
                    {engagementChartData.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={
                          engagementConfig[
                            entry.key as keyof typeof engagementConfig
                          ]?.color ?? "var(--chart-2)"
                        }
                      />
                    ))}
                    <Label
                      content={({ viewBox }) => {
                        if (!viewBox || !("cx" in viewBox)) return null;
                        const { cx, cy } = viewBox;
                        return (
                          <text
                            x={cx}
                            y={cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={cx}
                              y={(cy ?? 0) - 6}
                              className="fill-muted-foreground text-[11px]"
                            >
                              Total
                            </tspan>
                            <tspan
                              x={cx}
                              y={(cy ?? 0) + 14}
                              className="fill-foreground text-xl font-bold tabular-nums"
                            >
                              {totalLinks.toLocaleString("pt-BR")}
                            </tspan>
                          </text>
                        );
                      }}
                    />
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card
          ref={bucketsCardRef}
          className={cn(
            dashboardChartCardClassName(),
            "ring-0 [--card-spacing:--spacing(5)]",
          )}
        >
          <CardHeader className="space-y-1 pb-2">
            <ChartCardTitle>Faixas de cliques</ChartCardTitle>
            <CardDescription className="text-xs">
              Distribuição dos links por volume de cliques acumulados.
            </CardDescription>
            <CardAction>
              <CopyChartImageButton
                targetRef={bucketsCardRef}
                chartName="Faixas de cliques"
              />
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            <ChartContainer
              key={`buckets-${chartThemeKey}`}
              config={bucketsConfig}
              className="aspect-auto h-[min(260px,52vw)] w-full max-h-[280px]"
            >
              <BarChart
                accessibilityLayer
                data={bucketsChartData}
                margin={{ top: 16, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="4 4"
                  stroke="var(--dashboard-chart-grid-stroke, var(--border))"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={56}
                />
                <YAxis hide />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) =>
                        `${Number(value).toLocaleString("pt-BR")} links`
                      }
                    />
                  }
                />
                <Bar
                  dataKey="linkCount"
                  fill="var(--chart-1)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                >
                  <LabelList
                    dataKey="linkCount"
                    position="top"
                    offset={6}
                    formatter={formatDataLabel}
                    style={DATA_LABEL_STYLE}
                  />
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card
        ref={tagsCardRef}
        className={cn(
          dashboardChartCardClassName(),
          "mb-6 ring-0 [--card-spacing:--spacing(5)]",
        )}
      >
        <CardHeader className="space-y-1 pb-2">
          <ChartCardTitle>Cliques por tag</ChartCardTitle>
          <CardDescription className="text-xs">
            Soma dos cliques dos links de cada tag (um link em várias tags entra
            em mais de uma barra).
          </CardDescription>
          <CardAction>
            <CopyChartImageButton
              targetRef={tagsCardRef}
              chartName="Cliques por tag"
            />
          </CardAction>
        </CardHeader>
        <CardContent className="pt-0 pb-4">
          {tagsChartData.length === 0 ? (
            <ChartEmptyState message="Nenhuma tag com links para somar cliques." />
          ) : (
            <ChartContainer
              key={`tags-clicks-${chartThemeKey}`}
              config={tagsClicksConfig}
              className="aspect-auto h-[min(320px,55vw)] w-full max-h-[380px]"
            >
              <BarChart
                accessibilityLayer
                layout="vertical"
                data={tagsChartData}
                margin={{ top: 4, right: 48, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  horizontal={false}
                  strokeDasharray="4 4"
                  stroke="var(--dashboard-chart-grid-stroke, var(--border))"
                />
                <YAxis
                  type="category"
                  dataKey="tag"
                  width={112}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <XAxis type="number" hide />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, _name, item) => {
                        const links = Number(
                          (item.payload as { linkCount?: number }).linkCount ??
                            0,
                        );
                        return `${(item.payload as { tag: string }).tag}: ${Number(value).toLocaleString("pt-BR")} cliques · ${links.toLocaleString("pt-BR")} links`;
                      }}
                    />
                  }
                />
                <Bar
                  dataKey="clicks"
                  fill="var(--chart-2)"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={22}
                >
                  <LabelList
                    dataKey="clicks"
                    position="right"
                    offset={8}
                    formatter={formatDataLabel}
                    style={DATA_LABEL_STYLE}
                  />
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card
        ref={topLinksCardRef}
        className={cn(
          dashboardChartCardClassName(),
          "ring-0 [--card-spacing:--spacing(5)]",
        )}
      >
        <CardHeader className="space-y-1 pb-2">
          <ChartCardTitle>Links com mais cliques</ChartCardTitle>
          <CardDescription className="text-xs">
            Ranking dos links curtos com maior volume de acessos.
          </CardDescription>
          <CardAction>
            <CopyChartImageButton
              targetRef={topLinksCardRef}
              chartName="Links com mais cliques"
            />
          </CardAction>
        </CardHeader>
        <CardContent className="pt-0 pb-4">
          {topLinksChartData.length === 0 ? (
            <ChartEmptyState message="Nenhum link cadastrado." />
          ) : (
            <ChartContainer
              key={`top-links-${chartThemeKey}`}
              config={topLinksConfig}
              className="aspect-auto h-[min(280px,50vw)] w-full max-h-[340px]"
            >
              <BarChart
                accessibilityLayer
                layout="vertical"
                data={topLinksChartData}
                margin={{ top: 4, right: 48, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  horizontal={false}
                  strokeDasharray="4 4"
                  stroke="var(--dashboard-chart-grid-stroke, var(--border))"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <XAxis type="number" hide />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Bar
                  dataKey="clicks"
                  fill="var(--chart-3)"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={22}
                >
                  <LabelList
                    dataKey="clicks"
                    position="right"
                    offset={8}
                    formatter={formatDataLabel}
                    style={DATA_LABEL_STYLE}
                  />
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </>
  );
}
