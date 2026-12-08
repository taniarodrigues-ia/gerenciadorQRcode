import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardStats } from "@/lib/dashboard/get-dashboard-stats";

export const metadata = {
  title: "Dashboard | QR Links",
  description: "Visão geral dos links curtos e tags.",
};

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return <DashboardView stats={stats} />;
}
