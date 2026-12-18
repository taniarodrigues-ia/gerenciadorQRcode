import { DashboardView } from "@/components/dashboard/dashboard-view";
import { parseDashboardFilters } from "@/lib/dashboard/dashboard-filters";
import { getDashboardStats } from "@/lib/dashboard/get-dashboard-stats";

export const metadata = {
  title: "Dashboard | QR Links",
  description: "Visão geral dos links curtos e tags.",
};

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const params = await searchParams;
  const stats = await getDashboardStats(
    parseDashboardFilters({
      dia: params.dia,
      status: params.status,
      tag: params.tag,
    }),
  );

  return <DashboardView stats={stats} />;
}
