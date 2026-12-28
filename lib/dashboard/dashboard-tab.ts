/** Aba do dashboard, guardada na URL: /dashboard?aba=cliques */
export type DashboardTab = "visao-geral" | "cliques";

export const DASHBOARD_CLICKS_HREF = "/dashboard?aba=cliques";

export const DASHBOARD_DESCRIPTION =
  "Visão geral dos links e aba dedicada às métricas de cliques.";

export function parseDashboardTab(
  aba: string | string[] | undefined,
): DashboardTab {
  const value = Array.isArray(aba) ? aba[0] : aba;
  return value === "cliques" ? "cliques" : "visao-geral";
}
