import { io } from "next/cache";
import { ClicksMetricsView } from "@/components/clicks/clicks-metrics-view";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getClicksAnalytics } from "@/lib/clicks/get-clicks-analytics";
import { fetchTopTags } from "@/lib/dashboard/chart-data";
import { parseDashboardFilters } from "@/lib/dashboard/dashboard-filters";
import { parseDashboardTab } from "@/lib/dashboard/dashboard-tab";
import { getDashboardStats } from "@/lib/dashboard/get-dashboard-stats";

/** Quantas tags cabem no card “Links por tag”. */
const LINKS_BY_TAG_LIMIT = 4;

export const metadata = {
  title: "Dashboard | QR Links",
  description: "Visão geral dos links curtos, tags e métricas de cliques.",
};

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const params = await searchParams;

  if (parseDashboardTab(params.aba) === "cliques") {
    const [analytics, linksByTag] = await Promise.all([
      getClicksAnalytics(),
      fetchTopTags(LINKS_BY_TAG_LIMIT),
    ]);
    return <ClicksMetricsView analytics={analytics} linksByTag={linksByTag} />;
  }

  // Atalhos como “Hoje” dependem da data atual: calcula a cada visita.
  await io();
  const stats = await getDashboardStats(
    parseDashboardFilters({
      dia: params.dia,
      status: params.status,
      tag: params.tag,
      period: params.period,
      de: params.de,
      ate: params.ate,
    }),
  );

  return <DashboardView stats={stats} />;
}
