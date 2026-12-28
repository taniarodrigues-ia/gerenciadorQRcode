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
import { useTheme } from "@/components/theme/theme-provider";
import { DASHBOARD_CREATED_CHART_DAYS } from "@/lib/dashboard/dashboard-chart-constants";
import type {
  LinkStatusSlice,
  LinksCreatedDailyPoint,
  TopTagSlice,
} from "@/lib/dashboard/chart-types";
import { dashboardChartCardClassName } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";
import { useChartThemeKey } from "@/hooks/use-chart-theme-key";
import {
  CHART_CAPTURE_IGNORE_ATTR,
  CopyChartImageButton,
} from "@/components/dashboard/copy-chart-image-button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  saveCreatedChartType,
  useCreatedChartType,
} from "@/lib/dashboard/created-chart-type";
import { ChartColumnIcon, ChartLineIcon } from "lucide-react";
import { useDashboardFilters } from "@/components/dashboard/dashboard-filters";
import {
  isAdditiveClick,
  type DashboardFilterDimension,
} from "@/lib/dashboard/dashboard-filters";
import type { MouseHandlerDataParam } from "recharts";
import { useId, useMemo, useRef, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  LabelList,
  Pie,
  PieChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";

const createdChartConfig = {
  count: {
    label: "Links criados",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const statusChartConfig = {
  sem_expiracao: {
    label: "Sem expiração",
    color: "var(--chart-1)",
  },
  ativo: {
    label: "Expiração futura",
    color: "var(--chart-2)",
  },
  expirado: {
    label: "Expirados",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

const CREATED_CHART_MARGIN = { top: 22, right: 12, left: 0, bottom: 0 };

const DATA_LABEL_STYLE = {
  fill: "var(--foreground)",
  fontSize: 11,
  fontWeight: 600,
} as const;

/** Rótulo de dado em pt-BR; zero fica em branco para não poluir o gráfico. */
function formatDataLabel(value: unknown): string {
  const n = Number(value);
  return Number.isFinite(n) && n !== 0 ? n.toLocaleString("pt-BR") : "";
}

/** Arco mínimo de uma fatia (fração da rosca), para o rótulo caber dentro dela. */
const MIN_SLICE_SHARE = 0.05;
/** Largura (px) a partir da qual o rótulo cabe em duas linhas, na horizontal. */
const TWO_LINE_LABEL_MIN_ARC = 44;

function formatShare(value: number, total: number): string {
  const pct = total > 0 ? (value / total) * 100 : 0;
  if (pct > 0 && pct < 1) return "<1%";
  // Só mostra 100% quando é mesmo o total.
  const shown = value < total ? Math.min(99, Math.round(pct)) : 100;
  return `${shown}%`;
}

/** Quantidade e percentual dentro da fatia; nas finas, numa linha só ao longo do raio. */
function StatusSliceLabel({
  cx,
  cy,
  midAngle,
  startAngle,
  endAngle,
  innerRadius,
  outerRadius,
  count,
  share,
  color,
}: {
  cx: number;
  cy: number;
  midAngle: number;
  startAngle: number;
  endAngle: number;
  innerRadius: number;
  outerRadius: number;
  count: number;
  share: string;
  color: string;
}) {
  const radius = (innerRadius + outerRadius) / 2;
  const radians = (-midAngle * Math.PI) / 180;
  const x = cx + radius * Math.cos(radians);
  const y = cy + radius * Math.sin(radians);
  const arcWidth = (Math.abs(endAngle - startAngle) * Math.PI * radius) / 180;
  const countLabel = count.toLocaleString("pt-BR");
  const textProps = {
    x,
    y,
    fill: color,
    textAnchor: "middle",
    dominantBaseline: "central",
    pointerEvents: "none",
  } as const;

  if (arcWidth < TWO_LINE_LABEL_MIN_ARC) {
    // Na metade esquerda gira mais 180° para o texto não ficar de ponta-cabeça.
    const rotation = -midAngle + (Math.cos(radians) < 0 ? 180 : 0);
    return (
      <text
        {...textProps}
        fontSize={10}
        fontWeight={600}
        transform={`rotate(${rotation} ${x} ${y})`}
      >
        {`${countLabel} (${share})`}
      </text>
    );
  }

  return (
    <text {...textProps} fontSize={12} fontWeight={700}>
      <tspan x={x} dy="-0.55em">
        {countLabel}
      </tspan>
      <tspan x={x} dy="1.2em" fontSize={11} fontWeight={500}>
        {share}
      </tspan>
    </text>
  );
}

/** Itens não escolhidos ficam apagados quando a dimensão tem seleção (como no Power BI). */
const DIMMED_OPACITY = 0.3;

/** Índice do ponto clicado num gráfico de categorias (dia ou tag). */
function clickedIndex(state: MouseHandlerDataParam): number | null {
  const raw = state.activeTooltipIndex ?? state.activeIndex;
  if (raw === undefined || raw === null) return null;
  const index = Number(raw);
  return Number.isInteger(index) && index >= 0 ? index : null;
}

const tagsChartConfig = {
  count: {
    label: "Links",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

type DashboardAnalyticsChartsProps = {
  linksCreatedDaily: LinksCreatedDailyPoint[];
  /** true quando cada ponto é um mês (períodos longos). */
  createdByMonth: boolean;
  linkStatusSlices: LinkStatusSlice[];
  topTags: TopTagSlice[];
};

function ChartCardTitle({ children }: { children: ReactNode }) {
  return (
    <CardTitle className="flex items-center gap-2.5 text-base font-semibold">
      <span className="dashboard-chart-card-mark" aria-hidden />
      {children}
    </CardTitle>
  );
}

/** Alterna “Cadastros recentes” entre linha e colunas (fica fora da imagem copiada). */
function CreatedChartTypeToggle() {
  const chartType = useCreatedChartType();

  return (
    <ToggleGroup
      value={[chartType]}
      onValueChange={(next) => {
        const picked = next[0];
        if (picked === "line" || picked === "bar") saveCreatedChartType(picked);
      }}
      spacing={0}
      variant="outline"
      size="sm"
      aria-label="Tipo de gráfico"
      {...{ [CHART_CAPTURE_IGNORE_ATTR]: "" }}
      className="shrink-0"
    >
      <ToggleGroupItem
        value="line"
        aria-label="Ver em linha"
        title="Linha"
        className="data-pressed:bg-primary data-pressed:text-primary-foreground"
      >
        <ChartLineIcon />
      </ToggleGroupItem>
      <ToggleGroupItem
        value="bar"
        aria-label="Ver em colunas"
        title="Colunas"
        className="data-pressed:bg-primary data-pressed:text-primary-foreground"
      >
        <ChartColumnIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <p className="flex h-[220px] items-center justify-center text-center text-sm text-muted-foreground">
      {message}
    </p>
  );
}

function DonutCenterLabel({
  viewBox,
  total,
}: {
  viewBox?: unknown;
  total: number;
}) {
  if (!viewBox || typeof viewBox !== "object") return null;
  const box = viewBox as { cx?: number; cy?: number };
  const cx = box.cx;
  const cy = box.cy;
  if (cx == null || cy == null) return null;

  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
      <tspan
        x={cx}
        dy="-0.2em"
        fill="var(--foreground)"
        fontSize={22}
        fontWeight={700}
      >
        {total.toLocaleString("pt-BR")}
      </tspan>
      <tspan
        x={cx}
        dy="1.45em"
        fill="var(--muted-foreground)"
        fontSize={11}
        fontWeight={500}
      >
        total
      </tspan>
    </text>
  );
}

export function DashboardAnalyticsCharts({
  linksCreatedDaily,
  createdByMonth,
  linkStatusSlices,
  topTags,
}: DashboardAnalyticsChartsProps) {
  const chartThemeKey = useChartThemeKey();
  const { colorScheme } = useTheme();
  const areaGradientId = useId().replace(/:/g, "");
  const createdCardRef = useRef<HTMLDivElement>(null);
  const statusCardRef = useRef<HTMLDivElement>(null);
  const tagsCardRef = useRef<HTMLDivElement>(null);

  const tagsChartData = topTags.map((tag) => ({
    tagId: tag.tagId,
    tag: tag.tagName,
    count: tag.count,
  }));

  const crossFilter = useDashboardFilters();
  const clickableClass = crossFilter.enabled
    ? "cursor-pointer [&_.recharts-surface]:cursor-pointer"
    : undefined;
  const opacityFor = (dimension: DashboardFilterDimension, value: string) =>
    crossFilter.hasSelection(dimension) &&
    !crossFilter.isSelected(dimension, value)
      ? DIMMED_OPACITY
      : 1;

  const handleDayClick = (
    state: MouseHandlerDataParam,
    event: React.MouseEvent,
  ) => {
    // O filtro por clique é por dia; no gráfico mensal ele não se aplica.
    if (createdByMonth) return;
    const index = clickedIndex(state);
    const point = index === null ? undefined : linksCreatedDaily[index];
    if (point) crossFilter.select("days", point.day, isAdditiveClick(event));
  };

  const handleTagClick = (
    state: MouseHandlerDataParam,
    event: React.MouseEvent,
  ) => {
    const index = clickedIndex(state);
    const tagId = index === null ? null : tagsChartData[index]?.tagId;
    if (tagId) crossFilter.select("tagIds", tagId, isAdditiveClick(event));
  };

  const selectedDayLabels = linksCreatedDaily
    .filter((point) => crossFilter.isSelected("days", point.day))
    .map((point) => point.label);

  const { period } = crossFilter.filters;

  const statusTotal = linkStatusSlices.reduce(
    (sum, slice) => sum + slice.value,
    0,
  );
  // O arco tem um mínimo; os números exibidos são sempre os reais.
  const statusChartData = linkStatusSlices.map((slice) => ({
    ...slice,
    arc: Math.max(slice.value, statusTotal * MIN_SLICE_SHARE),
  }));
  const statusLabelColor = (status: LinkStatusSlice["status"]) => {
    // Fatia apagada deixa ver o fundo do card: usa a cor de texto do tema.
    if (opacityFor("statuses", status) < 1) return "var(--foreground)";
    // A 1ª cor é clara em todos os temas; as outras são escuras.
    return status === "sem_expiracao" ? "oklch(0.25 0 0)" : "white";
  };
  const periodTotal = useMemo(
    () => linksCreatedDaily.reduce((sum, point) => sum + point.count, 0),
    [linksCreatedDaily],
  );

  const statusFills = useMemo(
    () =>
      ({
        sem_expiracao: "var(--chart-1)",
        ativo: colorScheme === "neutro" ? "var(--chart-2)" : "var(--chart-4)",
        expirado: "var(--chart-5)",
      }) satisfies Record<LinkStatusSlice["status"], string>,
    [colorScheme],
  );

  const areaStroke = "var(--chart-2)";
  const areaFillTop = "var(--chart-1)";
  const createdChartType = useCreatedChartType();

  // Grade, eixos e tooltip iguais nos modos linha e colunas.
  const createdChartChrome = (
    <>
      <CartesianGrid
        vertical={false}
        strokeDasharray="4 4"
        stroke="var(--dashboard-chart-grid-stroke, var(--border))"
      />
      <XAxis
        dataKey="label"
        tickLine={false}
        axisLine={false}
        tickMargin={8}
        minTickGap={20}
        interval="preserveStartEnd"
      />
      <YAxis
        tickLine={false}
        axisLine={false}
        width="auto"
        tickMargin={4}
        allowDecimals={false}
        tick={{ fontSize: 11 }}
      />
      <ChartTooltip
        content={
          <ChartTooltipContent
            labelFormatter={(_, payload) => {
              const point = payload?.[0]?.payload as
                LinksCreatedDailyPoint | undefined;
              return point?.day
                ? new Date(`${point.day}T12:00:00Z`).toLocaleDateString(
                    "pt-BR",
                    createdByMonth
                      ? { month: "long", year: "numeric" }
                      : { weekday: "short", day: "2-digit", month: "short" },
                  )
                : "";
            }}
          />
        }
      />
    </>
  );

  return (
    <>
      <div
        className="mb-6 grid gap-4 lg:grid-cols-2 lg:gap-5"
        key={chartThemeKey}
      >
        <Card
          ref={createdCardRef}
          className={cn(
            dashboardChartCardClassName(),
            "ring-0 [--card-spacing:--spacing(5)]",
          )}
        >
          <CardHeader className="space-y-1 pb-2">
            <ChartCardTitle>Cadastros recentes</ChartCardTitle>
            <CardDescription className="text-xs leading-relaxed">
              {period.kind === "range"
                ? `Novos links · ${period.label}`
                : `Novos links nos últimos ${DASHBOARD_CREATED_CHART_DAYS} dias`}{" "}
              ·{" "}
              <span className="font-medium text-primary">
                {periodTotal.toLocaleString("pt-BR")}
              </span>{" "}
              no período
            </CardDescription>
            <CardAction className="flex items-center gap-1">
              <CreatedChartTypeToggle />
              <CopyChartImageButton
                targetRef={createdCardRef}
                chartName="Cadastros recentes"
              />
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            {linksCreatedDaily.length === 0 ? (
              <ChartEmptyState message="Sem dados de cadastro no período." />
            ) : (
              <ChartContainer
                key={`created-${chartThemeKey}`}
                config={createdChartConfig}
                className={cn(
                  "aspect-auto h-[min(240px,42vw)] w-full max-h-[260px]",
                  !createdByMonth && clickableClass,
                )}
              >
                {createdChartType === "bar" ? (
                  <BarChart
                    accessibilityLayer
                    data={linksCreatedDaily}
                    margin={CREATED_CHART_MARGIN}
                    onClick={handleDayClick}
                  >
                    {createdChartChrome}
                    <Bar
                      dataKey="count"
                      fill={areaStroke}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    >
                      <LabelList
                        dataKey="count"
                        position="top"
                        offset={6}
                        formatter={formatDataLabel}
                        style={DATA_LABEL_STYLE}
                      />
                      {linksCreatedDaily.map((point) => (
                        <Cell
                          key={point.day}
                          fillOpacity={opacityFor("days", point.day)}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <AreaChart
                    accessibilityLayer
                    data={linksCreatedDaily}
                    margin={CREATED_CHART_MARGIN}
                    onClick={handleDayClick}
                  >
                    <defs>
                      <linearGradient
                        id={areaGradientId}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={areaFillTop}
                          stopOpacity={0.45}
                        />
                        <stop
                          offset="100%"
                          stopColor={areaFillTop}
                          stopOpacity={0.03}
                        />
                      </linearGradient>
                    </defs>
                    {createdChartChrome}
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke={areaStroke}
                      strokeWidth={2}
                      fill={`url(#${areaGradientId})`}
                      dot={false}
                      activeDot={{ r: 4, fill: areaStroke, strokeWidth: 0 }}
                    >
                      <LabelList
                        dataKey="count"
                        position="top"
                        offset={8}
                        formatter={formatDataLabel}
                        style={DATA_LABEL_STYLE}
                      />
                    </Area>
                    {selectedDayLabels.map((label) => (
                      <ReferenceLine
                        key={label}
                        x={label}
                        stroke={areaStroke}
                        strokeWidth={2}
                        strokeDasharray="3 3"
                      />
                    ))}
                  </AreaChart>
                )}
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card
          ref={statusCardRef}
          className={cn(
            dashboardChartCardClassName(),
            "ring-0 [--card-spacing:--spacing(5)]",
          )}
        >
          <CardHeader className="space-y-1 pb-2">
            <ChartCardTitle>Status dos links</ChartCardTitle>
            <CardDescription className="text-xs">
              Distribuição por expiração e validade
            </CardDescription>
            <CardAction>
              <CopyChartImageButton
                targetRef={statusCardRef}
                chartName="Status dos links"
              />
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            {linkStatusSlices.length === 0 ? (
              <ChartEmptyState message="Nenhum link cadastrado." />
            ) : (
              <ChartContainer
                key={`status-${chartThemeKey}`}
                config={statusChartConfig}
                className={cn(
                  "mx-auto aspect-square h-[min(280px,70vw)] w-full",
                  clickableClass,
                )}
              >
                <PieChart>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        hideLabel
                        formatter={(_value, _name, item) => {
                          const slice = item.payload as LinkStatusSlice;
                          return (
                            <>
                              <span
                                className="size-2.5 shrink-0 rounded-[2px]"
                                style={{
                                  backgroundColor: statusFills[slice.status],
                                }}
                              />
                              <span className="text-muted-foreground">
                                {slice.label}
                              </span>
                              <span className="ml-auto font-medium tabular-nums">
                                {slice.value.toLocaleString("pt-BR")} (
                                {formatShare(slice.value, statusTotal)})
                              </span>
                            </>
                          );
                        }}
                      />
                    }
                  />
                  <Pie
                    data={statusChartData}
                    dataKey="arc"
                    nameKey="status"
                    innerRadius="56%"
                    outerRadius="96%"
                    label={(props) => {
                      const slice = linkStatusSlices[props.index ?? -1];
                      if (!slice) return null;
                      return (
                        <StatusSliceLabel
                          cx={Number(props.cx)}
                          cy={Number(props.cy)}
                          midAngle={props.midAngle ?? 0}
                          startAngle={props.startAngle ?? 0}
                          endAngle={props.endAngle ?? 0}
                          innerRadius={Number(props.innerRadius)}
                          outerRadius={Number(props.outerRadius)}
                          count={slice.value}
                          share={formatShare(slice.value, statusTotal)}
                          color={statusLabelColor(slice.status)}
                        />
                      );
                    }}
                    labelLine={false}
                    paddingAngle={linkStatusSlices.length > 1 ? 1.5 : 0}
                    stroke="var(--dashboard-chart-card-bg, var(--card))"
                    strokeWidth={3}
                    onClick={(_, index, event) => {
                      const slice = linkStatusSlices[index];
                      if (slice) {
                        crossFilter.select(
                          "statuses",
                          slice.status,
                          isAdditiveClick(event),
                        );
                      }
                    }}
                  >
                    {linkStatusSlices.map((slice) => (
                      <Cell
                        key={slice.status}
                        fill={statusFills[slice.status]}
                        fillOpacity={opacityFor("statuses", slice.status)}
                      />
                    ))}
                    <Label
                      content={(props) => (
                        <DonutCenterLabel
                          viewBox={props.viewBox}
                          total={statusTotal}
                        />
                      )}
                    />
                  </Pie>
                </PieChart>
              </ChartContainer>
            )}
            {linkStatusSlices.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs">
                {linkStatusSlices.map((slice) => (
                  <li
                    key={slice.status}
                    className="dashboard-chart-legend-row border-b pb-2 last:border-0 last:pb-0"
                  >
                    <button
                      type="button"
                      disabled={!crossFilter.enabled}
                      aria-pressed={crossFilter.isSelected(
                        "statuses",
                        slice.status,
                      )}
                      onClick={(event) =>
                        crossFilter.select(
                          "statuses",
                          slice.status,
                          isAdditiveClick(event),
                        )
                      }
                      style={{ opacity: opacityFor("statuses", slice.status) }}
                      className="-mx-1 flex w-[calc(100%+0.5rem)] items-center justify-between gap-2 rounded-md px-1 py-0.5 text-left transition-[opacity,background-color] enabled:hover:bg-muted/60 disabled:cursor-default"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: statusFills[slice.status],
                          }}
                        />
                        <span className="truncate">{slice.label}</span>
                      </span>
                      <span className="shrink-0 tabular-nums font-semibold text-foreground">
                        {slice.value.toLocaleString("pt-BR")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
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
          <ChartCardTitle>Tags mais usadas</ChartCardTitle>
          <CardDescription className="text-xs">
            Quantidade de links por tag (top 8).
          </CardDescription>
          <CardAction>
            <CopyChartImageButton
              targetRef={tagsCardRef}
              chartName="Tags mais usadas"
            />
          </CardAction>
        </CardHeader>
        <CardContent className="pt-0 pb-4">
          {tagsChartData.length === 0 ? (
            <ChartEmptyState message="Nenhuma tag associada a links." />
          ) : (
            <ChartContainer
              key={`tags-${chartThemeKey}`}
              config={tagsChartConfig}
              className={cn(
                "aspect-auto h-[min(280px,50vw)] w-full max-h-[320px]",
                clickableClass,
              )}
            >
              <BarChart
                accessibilityLayer
                layout="vertical"
                data={tagsChartData}
                margin={{ top: 4, right: 48, left: 4, bottom: 4 }}
                onClick={handleTagClick}
              >
                <CartesianGrid
                  horizontal={false}
                  strokeDasharray="4 4"
                  stroke="var(--dashboard-chart-grid-stroke, var(--border))"
                />
                <YAxis
                  type="category"
                  dataKey="tag"
                  width={96}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <XAxis type="number" hide />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Bar
                  dataKey="count"
                  fill="var(--chart-3)"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={20}
                >
                  <LabelList
                    dataKey="count"
                    position="right"
                    offset={8}
                    formatter={formatDataLabel}
                    style={DATA_LABEL_STYLE}
                  />
                  {tagsChartData.map((row) => (
                    <Cell
                      key={row.tagId ?? row.tag}
                      fillOpacity={
                        row.tagId ? opacityFor("tagIds", row.tagId) : 1
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </>
  );
}
